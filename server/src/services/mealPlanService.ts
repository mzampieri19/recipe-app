import { db } from "../db/client.js";
import { applyFavoriteBias, parseDescriptor, type SearchIntent } from "./biasService.js";
import { cachedComplexSearch, cachedRecipeInformation } from "./cache.js";
import { scaleIngredients } from "./scalingService.js";
import type { MealGroup, MealPlanResult, PlannedMeal } from "../types/domain.js";

/** Always required so plans surface main dishes, not desserts/snacks/drinks. */
const MEAL_TYPE = "main course";

function relaxationAttempts(intent: SearchIntent): SearchIntent[] {
  const attempts: SearchIntent[] = [intent];
  if (intent.diet) attempts.push({ ...intent, diet: undefined });
  if (intent.query) attempts.push({ ...attempts[attempts.length - 1], query: undefined });
  if (intent.cuisine) attempts.push({ ...attempts[attempts.length - 1], cuisine: undefined });
  return attempts;
}

async function findCandidates(
  intent: SearchIntent,
  needed: number,
  excludeIds: Set<number>
): Promise<number[]> {
  for (const attempt of relaxationAttempts(intent)) {
    const response = await cachedComplexSearch({
      cuisine: attempt.cuisine,
      diet: attempt.diet,
      query: attempt.query,
      type: MEAL_TYPE,
      number: needed * 3,
      instructionsRequired: true,
      addRecipeInformation: false,
    });
    const candidates = response.results
      .map((result) => result.id)
      .filter((id) => !excludeIds.has(id));
    if (candidates.length >= needed) {
      return candidates.slice(0, needed);
    }
  }
  return [];
}

async function buildMeal(
  spoonacularId: number,
  mealIndex: number,
  groupIndex: number,
  servingsPerMeal: number
): Promise<PlannedMeal> {
  const recipe = await cachedRecipeInformation(spoonacularId);
  const ingredients = scaleIngredients(recipe.extendedIngredients, servingsPerMeal, recipe.servings);
  const steps = recipe.analyzedInstructions[0]?.steps ?? [];

  return {
    mealIndex,
    groupIndex,
    spoonacularId,
    title: recipe.title,
    imageUrl: recipe.image ?? null,
    cuisines: recipe.cuisines,
    requestedServings: servingsPerMeal,
    sourceServings: recipe.servings,
    ingredients,
    instructions: steps.map((step) => ({ number: step.number, step: step.step })),
    readyInMinutes: recipe.readyInMinutes ?? null,
  };
}

export async function generateMealPlan(mealGroups: MealGroup[]): Promise<MealPlanResult> {
  const meals: PlannedMeal[] = [];
  const unresolved: MealPlanResult["unresolved"] = [];
  const usedIds = new Set<number>();

  for (let groupIndex = 0; groupIndex < mealGroups.length; groupIndex++) {
    const group = mealGroups[groupIndex];
    const parsed = parseDescriptor(group.descriptor);
    const intent = applyFavoriteBias(parsed);

    const candidateIds = await findCandidates(intent, group.count, usedIds);

    if (candidateIds.length < group.count) {
      unresolved.push({
        groupIndex,
        reason: "Not enough matching recipes found even after relaxing constraints.",
      });
    }

    for (const spoonacularId of candidateIds) {
      usedIds.add(spoonacularId);
      meals.push(await buildMeal(spoonacularId, meals.length, groupIndex, group.servingsPerMeal));
    }
  }

  const result = db
    .prepare(
      "INSERT INTO meal_plans (meal_groups_json, plan_json) VALUES (?, ?)"
    )
    .run(JSON.stringify(mealGroups), JSON.stringify(meals));

  return {
    mealPlanId: Number(result.lastInsertRowid),
    meals,
    unresolved,
  };
}

export function getMealPlan(id: number): { meals: PlannedMeal[] } | undefined {
  const row = db
    .prepare("SELECT plan_json FROM meal_plans WHERE id = ?")
    .get(id) as unknown as { plan_json: string } | undefined;
  if (!row) return undefined;
  return { meals: JSON.parse(row.plan_json) as PlannedMeal[] };
}

export async function regenerateMeal(
  mealPlanId: number,
  mealIndex: number,
  overrideDescriptor?: string
): Promise<PlannedMeal | undefined> {
  const planRow = db
    .prepare("SELECT meal_groups_json, plan_json FROM meal_plans WHERE id = ?")
    .get(mealPlanId) as unknown as { meal_groups_json: string; plan_json: string } | undefined;
  if (!planRow) return undefined;

  const mealGroups = JSON.parse(planRow.meal_groups_json) as MealGroup[];
  const meals = JSON.parse(planRow.plan_json) as PlannedMeal[];
  const targetMeal = meals[mealIndex];
  if (!targetMeal) return undefined;

  const group = mealGroups[targetMeal.groupIndex];
  if (!group) return undefined;

  const descriptor = overrideDescriptor?.trim() || group.descriptor;
  const usedIds = new Set(meals.map((meal) => meal.spoonacularId));
  const parsed = parseDescriptor(descriptor);
  const intent = applyFavoriteBias(parsed);
  const [candidateId] = await findCandidates(intent, 1, usedIds);
  if (!candidateId) return undefined;

  const newMeal = await buildMeal(candidateId, mealIndex, targetMeal.groupIndex, group.servingsPerMeal);

  const updatedMeals = meals.map((meal, i) => (i === mealIndex ? newMeal : meal));

  db.prepare("UPDATE meal_plans SET plan_json = ? WHERE id = ?").run(
    JSON.stringify(updatedMeals),
    mealPlanId
  );

  return newMeal;
}
