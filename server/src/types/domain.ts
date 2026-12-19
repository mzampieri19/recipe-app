export interface MealGroup {
  count: number;
  servingsPerMeal: number;
  descriptor?: string;
}

export interface ScaledIngredient {
  name: string;
  normalizedName: string;
  amount: number | null;
  unit: string;
  aisle: string;
  vague: boolean;
}

export interface InstructionStep {
  number: number;
  step: string;
}

export interface PlannedMeal {
  /** Position of this meal within the plan's meals array — stable identity for regeneration. */
  mealIndex: number;
  groupIndex: number;
  spoonacularId: number;
  title: string;
  imageUrl: string | null;
  cuisines: string[];
  requestedServings: number;
  sourceServings: number;
  ingredients: ScaledIngredient[];
  instructions: InstructionStep[];
  readyInMinutes: number | null;
}

export interface MealPlanResult {
  mealPlanId: number;
  meals: PlannedMeal[];
  unresolved: { groupIndex: number; reason: string }[];
}

export interface ShoppingListLine {
  amount: number | null;
  unit: string;
  recipeTitles: string[];
}

export interface ShoppingListItem {
  normalizedName: string;
  displayName: string;
  aisle: string;
  lines: ShoppingListLine[];
}

export interface ShoppingListAisleGroup {
  aisle: string;
  items: ShoppingListItem[];
}

export interface FavoriteRecipe {
  spoonacularId: number;
  title: string;
  imageUrl: string | null;
  cuisines: string[];
  favoritedAt: string;
}

export interface FavoriteIngredient {
  name: string;
  favoritedAt: string;
}

export interface MealPlanHistoryEntry {
  id: number;
  createdAt: string;
  mealGroups: MealGroup[];
  mealCount: number;
}
