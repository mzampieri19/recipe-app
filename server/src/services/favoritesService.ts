import { db } from "../db/client.js";
import { normalizeIngredientName } from "./scalingService.js";
import type { FavoriteIngredient, FavoriteRecipe } from "../types/domain.js";

interface FavoriteRecipeRow {
  spoonacular_id: number;
  title: string;
  image_url: string | null;
  cuisines: string | null;
  favorited_at: string;
}

function rowToFavoriteRecipe(row: FavoriteRecipeRow): FavoriteRecipe {
  return {
    spoonacularId: row.spoonacular_id,
    title: row.title,
    imageUrl: row.image_url,
    cuisines: row.cuisines ? (JSON.parse(row.cuisines) as string[]) : [],
    favoritedAt: row.favorited_at,
  };
}

export function listFavoriteRecipes(): FavoriteRecipe[] {
  const rows = db
    .prepare("SELECT * FROM favorite_recipes ORDER BY favorited_at DESC")
    .all() as unknown as FavoriteRecipeRow[];
  return rows.map(rowToFavoriteRecipe);
}

export function addFavoriteRecipe(input: {
  spoonacularId: number;
  title: string;
  imageUrl: string | null;
  cuisines: string[];
}): void {
  db.prepare(
    `INSERT INTO favorite_recipes (spoonacular_id, title, image_url, cuisines)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(spoonacular_id) DO NOTHING`
  ).run(input.spoonacularId, input.title, input.imageUrl, JSON.stringify(input.cuisines));
}

export function removeFavoriteRecipe(spoonacularId: number): void {
  db.prepare("DELETE FROM favorite_recipes WHERE spoonacular_id = ?").run(spoonacularId);
}

export function listFavoriteIngredients(): FavoriteIngredient[] {
  const rows = db
    .prepare("SELECT name, favorited_at FROM favorite_ingredients ORDER BY favorited_at DESC")
    .all() as unknown as { name: string; favorited_at: string }[];
  return rows.map((row) => ({ name: row.name, favoritedAt: row.favorited_at }));
}

export function addFavoriteIngredient(name: string): void {
  const normalized = normalizeIngredientName(name);
  db.prepare(
    "INSERT INTO favorite_ingredients (name) VALUES (?) ON CONFLICT(name) DO NOTHING"
  ).run(normalized);
}

export function removeFavoriteIngredient(name: string): void {
  db.prepare("DELETE FROM favorite_ingredients WHERE name = ?").run(normalizeIngredientName(name));
}

export function mostCommonFavoriteCuisine(): string | undefined {
  const recipes = listFavoriteRecipes();
  const counts = new Map<string, number>();
  for (const recipe of recipes) {
    for (const cuisine of recipe.cuisines) {
      counts.set(cuisine, (counts.get(cuisine) ?? 0) + 1);
    }
  }
  let best: string | undefined;
  let bestCount = 0;
  for (const [cuisine, count] of counts) {
    if (count > bestCount) {
      best = cuisine;
      bestCount = count;
    }
  }
  return best;
}

export function topFavoriteIngredientNames(limit: number): string[] {
  return listFavoriteIngredients()
    .slice(0, limit)
    .map((ingredient) => ingredient.name);
}
