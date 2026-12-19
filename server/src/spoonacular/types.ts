export interface SpoonacularSearchResult {
  id: number;
  title: string;
  image?: string;
}

export interface SpoonacularComplexSearchResponse {
  results: SpoonacularSearchResult[];
  totalResults: number;
}

export interface SpoonacularIngredient {
  id: number;
  name: string;
  nameClean?: string;
  amount: number;
  unit: string;
  aisle?: string;
}

export interface SpoonacularInstructionStep {
  number: number;
  step: string;
}

export interface SpoonacularAnalyzedInstruction {
  name: string;
  steps: SpoonacularInstructionStep[];
}

export interface SpoonacularRecipeInformation {
  id: number;
  title: string;
  image?: string;
  servings: number;
  readyInMinutes?: number;
  cuisines: string[];
  diets: string[];
  extendedIngredients: SpoonacularIngredient[];
  analyzedInstructions: SpoonacularAnalyzedInstruction[];
}

export interface SpoonacularSimilarRecipe {
  id: number;
  title: string;
  imageType?: string;
  readyInMinutes?: number;
  servings?: number;
}

export interface ComplexSearchParams {
  cuisine?: string;
  diet?: string;
  query?: string;
  /** Spoonacular recipe type, e.g. "main course". Used to exclude snacks/desserts/drinks from meal plans. */
  type?: string;
  number: number;
  instructionsRequired?: boolean;
  addRecipeInformation?: boolean;
}
