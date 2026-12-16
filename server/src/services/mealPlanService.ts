import { db } from "../db/client.js";
import { applyFavoriteBias, parseDescriptor, type SearchIntent } from "./biasService.js";
import { cachedComplexSearch, cachedRecipeInformation } from "./cache.js";
import { scaleIngredients } from "./scalingService.js";
import type { MealGroup, MealPlanResult, PlannedMeal } from "../types/domain.js";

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
      const recipe = await cachedRecipeInformation(spoonacularId);
      const ingredients = scaleIngredients(
        recipe.extendedIngredients,
        group.servingsPerMeal,
        recipe.servings
      );
      const steps = recipe.analyzedInstructions[0]?.steps ?? [];

      meals.push({
        groupIndex,
        spoonacularId,
        title: recipe.title,
        imageUrl: recipe.image ?? null,
        cuisines: recipe.cuisines,
        requestedServings: group.servingsPerMeal,
        sourceServings: recipe.servings,
        ingredients,
        instructions: steps.map((step) => ({ number: step.number, step: step.step })),
        readyInMinutes: recipe.readyInMinutes ?? null,
      });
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
  groupIndex: number
): Promise<PlannedMeal | undefined> {
  const planRow = db
    .prepare("SELECT meal_groups_json, plan_json FROM meal_plans WHERE id = ?")
    .get(mealPlanId) as unknown as { meal_groups_json: string; plan_json: string } | undefined;
  if (!planRow) return undefined;

  const mealGroups = JSON.parse(planRow.meal_groups_json) as MealGroup[];
  const meals = JSON.parse(planRow.plan_json) as PlannedMeal[];
  const group = mealGroups[groupIndex];
  if (!group) return undefined;

  const usedIds = new Set(meals.map((meal) => meal.spoonacularId));
  const parsed = parseDescriptor(group.descriptor);
  const intent = applyFavoriteBias(parsed);
  const [candidateId] = await findCandidates(intent, 1, usedIds);
  if (!candidateId) return undefined;

  const recipe = await cachedRecipeInformation(candidateId);
  const ingredients = scaleIngredients(
    recipe.extendedIngredients,
    group.servingsPerMeal,
    recipe.servings
  );
  const steps = recipe.analyzedInstructions[0]?.steps ?? [];

  const newMeal: PlannedMeal = {
    groupIndex,
    spoonacularId: candidateId,
    title: recipe.title,
    imageUrl: recipe.image ?? null,
    cuisines: recipe.cuisines,
    requestedServings: group.servingsPerMeal,
    sourceServings: recipe.servings,
    ingredients,
    instructions: steps.map((step) => ({ number: step.number, step: step.step })),
    readyInMinutes: recipe.readyInMinutes ?? null,
  };

  const indexToReplace = meals.findIndex((meal) => meal.groupIndex === groupIndex);
  const updatedMeals =
    indexToReplace === -1
      ? [...meals, newMeal]
      : meals.map((meal, i) => (i === indexToReplace ? newMeal : meal));

  db.prepare("UPDATE meal_plans SET plan_json = ? WHERE id = ?").run(
    JSON.stringify(updatedMeals),
    mealPlanId
  );

  return newMeal;
}
