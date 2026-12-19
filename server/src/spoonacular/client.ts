import { SPOONACULAR_API_KEY } from "../config.js";
import type {
  ComplexSearchParams,
  SpoonacularComplexSearchResponse,
  SpoonacularRecipeInformation,
  SpoonacularSimilarRecipe,
} from "./types.js";

const BASE_URL = "https://api.spoonacular.com";

/** Thrown when Spoonacular rejects a request for reasons the caller should distinguish. */
export class SpoonacularError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** True when the daily point quota is exhausted (402) — retrying won't help until it resets. */
    readonly quotaExhausted: boolean
  ) {
    super(message);
    this.name = "SpoonacularError";
  }
}

async function request<T>(pathname: string, params: Record<string, string | number | boolean | undefined>): Promise<T> {
  const url = new URL(BASE_URL + pathname);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  // Spoonacular accepts the key either as an `apiKey` query param or an `x-api-key`
  // header. We use the header so the key never lands in a URL (and so can't leak
  // into logs, error messages, or proxy access logs).
  const response = await fetch(url, {
    headers: { "x-api-key": SPOONACULAR_API_KEY },
  });
  const quotaUsed = response.headers.get("x-api-quota-used");
  const quotaLeft = response.headers.get("x-api-quota-left");
  if (quotaUsed || quotaLeft) {
    console.log(`[spoonacular] quota used=${quotaUsed} left=${quotaLeft} (${pathname})`);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    // 402 = daily point quota spent. 401 = bad/missing key.
    throw new SpoonacularError(
      `Spoonacular request failed (${response.status} ${pathname}): ${body}`,
      response.status,
      response.status === 402
    );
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
    type: params.type,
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
