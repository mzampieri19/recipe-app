import { db } from "../db/client.js";
import * as spoonacular from "../spoonacular/client.js";
import type {
  ComplexSearchParams,
  SpoonacularComplexSearchResponse,
  SpoonacularRecipeInformation,
  SpoonacularSimilarRecipe,
} from "../spoonacular/types.js";

const SEARCH_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function searchCacheKey(params: ComplexSearchParams): string {
  return [
    `cuisine=${params.cuisine ?? ""}`,
    `diet=${params.diet ?? ""}`,
    `query=${params.query ?? ""}`,
    `type=${params.type ?? ""}`,
    `number=${params.number}`,
  ].join("&");
}

export async function cachedComplexSearch(
  params: ComplexSearchParams
): Promise<SpoonacularComplexSearchResponse> {
  const key = searchCacheKey(params);
  const row = db
    .prepare("SELECT fetched_at, response_json FROM search_cache WHERE cache_key = ?")
    .get(key) as unknown as { fetched_at: string; response_json: string } | undefined;

  if (row) {
    const age = Date.now() - new Date(row.fetched_at + "Z").getTime();
    if (age < SEARCH_CACHE_TTL_MS) {
      return JSON.parse(row.response_json) as SpoonacularComplexSearchResponse;
    }
  }

  const result = await spoonacular.complexSearch(params);
  db.prepare(
    `INSERT INTO search_cache (cache_key, fetched_at, response_json) VALUES (?, datetime('now'), ?)
     ON CONFLICT(cache_key) DO UPDATE SET fetched_at = datetime('now'), response_json = excluded.response_json`
  ).run(key, JSON.stringify(result));

  return result;
}

export async function cachedRecipeInformation(id: number): Promise<SpoonacularRecipeInformation> {
  const row = db
    .prepare("SELECT response_json FROM recipe_cache WHERE spoonacular_id = ?")
    .get(id) as unknown as { response_json: string } | undefined;

  if (row) {
    return JSON.parse(row.response_json) as SpoonacularRecipeInformation;
  }

  const result = await spoonacular.getRecipeInformation(id);
  db.prepare(
    "INSERT OR REPLACE INTO recipe_cache (spoonacular_id, fetched_at, response_json) VALUES (?, datetime('now'), ?)"
  ).run(id, JSON.stringify(result));

  return result;
}

export async function cachedSimilarRecipes(id: number): Promise<SpoonacularSimilarRecipe[]> {
  const row = db
    .prepare("SELECT response_json FROM similar_cache WHERE source_spoonacular_id = ?")
    .get(id) as unknown as { response_json: string } | undefined;

  if (row) {
    return JSON.parse(row.response_json) as SpoonacularSimilarRecipe[];
  }

  const result = await spoonacular.getSimilarRecipes(id);
  db.prepare(
    "INSERT OR REPLACE INTO similar_cache (source_spoonacular_id, fetched_at, response_json) VALUES (?, datetime('now'), ?)"
  ).run(id, JSON.stringify(result));

  return result;
}
