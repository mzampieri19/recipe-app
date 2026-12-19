import type {
  FavoriteIngredient,
  FavoriteRecipe,
  MealGroup,
  MealPlanHistoryEntry,
  MealPlanResult,
  PlannedMeal,
  ShoppingListAisleGroup,
  SimilarRecipe,
} from "../types/domain";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request to ${path} failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function generateMealPlan(mealGroups: MealGroup[]): Promise<MealPlanResult> {
  return request("/meal-plan", { method: "POST", body: JSON.stringify({ mealGroups }) });
}

export function getMealPlan(id: number): Promise<{ meals: PlannedMeal[] }> {
  return request(`/meal-plan/${id}`);
}

export function regenerateMeal(
  mealPlanId: number,
  mealIndex: number,
  descriptor?: string
): Promise<{ meal: PlannedMeal }> {
  return request(`/meal-plan/${mealPlanId}/regenerate-meal`, {
    method: "POST",
    body: JSON.stringify({ mealIndex, descriptor }),
  });
}

export function getShoppingList(mealPlanId: number): Promise<{ aisles: ShoppingListAisleGroup[] }> {
  return request(`/meal-plan/${mealPlanId}/shopping-list`);
}

export function listFavoriteRecipes(): Promise<{ recipes: FavoriteRecipe[] }> {
  return request("/favorites/recipes");
}

export function addFavoriteRecipe(recipe: {
  spoonacularId: number;
  title: string;
  imageUrl: string | null;
  cuisines: string[];
}): Promise<void> {
  return request("/favorites/recipes", { method: "POST", body: JSON.stringify(recipe) });
}

export function removeFavoriteRecipe(spoonacularId: number): Promise<void> {
  return request(`/favorites/recipes/${spoonacularId}`, { method: "DELETE" });
}

export function listFavoriteIngredients(): Promise<{ ingredients: FavoriteIngredient[] }> {
  return request("/favorites/ingredients");
}

export function addFavoriteIngredient(name: string): Promise<void> {
  return request("/favorites/ingredients", { method: "POST", body: JSON.stringify({ name }) });
}

export function removeFavoriteIngredient(name: string): Promise<void> {
  return request(`/favorites/ingredients/${encodeURIComponent(name)}`, { method: "DELETE" });
}

export function getFavoritesHints(): Promise<{ cuisine: string | null; ingredients: string[] }> {
  return request("/favorites/hints");
}

export function getSimilarRecipes(spoonacularId: number): Promise<{ similar: SimilarRecipe[] }> {
  return request(`/recipes/${spoonacularId}/similar`);
}

export function listHistory(): Promise<{ history: MealPlanHistoryEntry[] }> {
  return request("/meal-plans");
}
