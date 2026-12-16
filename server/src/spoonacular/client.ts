import { SPOONACULAR_API_KEY } from "../config.js";
import type {
  ComplexSearchParams,
  SpoonacularComplexSearchResponse,
  SpoonacularRecipeInformation,
  SpoonacularSimilarRecipe,
} from "./types.js";

const BASE_URL = "https://api.spoonacular.com";

async function request<T>(pathname: string, params: Record<string, string | number | boolean | undefined>): Promise<T> {
  const url = new URL(BASE_URL + pathname);
  url.searchParams.set("apiKey", SPOONACULAR_API_KEY);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url);
  const quotaUsed = response.headers.get("x-api-quota-used");
  const quotaLeft = response.headers.get("x-api-quota-left");
  if (quotaUsed || quotaLeft) {
    console.log(`[spoonacular] quota used=${quotaUsed} left=${quotaLeft} (${pathname})`);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Spoonacular request failed (${response.status} ${pathname}): ${body}`);
  }

  return (await response.json()) as T;
}

export async function complexSearch(
  params: ComplexSearchParams
): Promise<SpoonacularComplexSearchResponse> {
  return request<SpoonacularComplexSearchResponse>("/recipes/complexSearch", {
    cuisine: params.cuisine,
    diet: params.diet,
    query: params.query,
    number: params.number,
    instructionsRequired: params.instructionsRequired,
    addRecipeInformation: params.addRecipeInformation,
  });
}

export async function getRecipeInformation(id: number): Promise<SpoonacularRecipeInformation> {
  return request<SpoonacularRecipeInformation>(`/recipes/${id}/information`, {
    includeNutrition: false,
  });
}

export async function getSimilarRecipes(id: number): Promise<SpoonacularSimilarRecipe[]> {
  return request<SpoonacularSimilarRecipe[]>(`/recipes/${id}/similar`, {});
}
