import type { SpoonacularIngredient } from "../spoonacular/types.js";
import type { ScaledIngredient } from "../types/domain.js";

const VAGUE_UNITS = new Set(["", "to taste", "pinch", "dash", "splash", "handful"]);

export function normalizeIngredientName(name: string): string {
  return name.trim().toLowerCase();
}

export function scalingFactor(requestedServings: number, sourceServings: number): number {
  if (!sourceServings || sourceServings <= 0) return 1;
  return requestedServings / sourceServings;
}

export function scaleIngredient(
  ingredient: SpoonacularIngredient,
  factor: number
): ScaledIngredient {
  const unit = (ingredient.unit ?? "").trim();
  const isVague = ingredient.amount === 0 || VAGUE_UNITS.has(unit.toLowerCase());
  const displayName = ingredient.nameClean || ingredient.name;

  return {
    name: displayName,
    normalizedName: normalizeIngredientName(displayName),
    amount: isVague ? null : Math.round(ingredient.amount * factor * 100) / 100,
    unit,
    aisle: ingredient.aisle || "Other",
    vague: isVague,
  };
}

export function scaleIngredients(
  ingredients: SpoonacularIngredient[],
  requestedServings: number,
  sourceServings: number
): ScaledIngredient[] {
  const factor = scalingFactor(requestedServings, sourceServings);
  return ingredients.map((ingredient) => scaleIngredient(ingredient, factor));
}
