import { mostCommonFavoriteCuisine, topFavoriteIngredientNames } from "./favoritesService.js";

export const KNOWN_CUISINES = [
  "African", "American", "British", "Cajun", "Caribbean", "Chinese",
  "Eastern European", "European", "French", "German", "Greek", "Indian",
  "Irish", "Italian", "Japanese", "Jewish", "Korean", "Latin American",
  "Mediterranean", "Mexican", "Middle Eastern", "Nordic", "Southern",
  "Spanish", "Thai", "Vietnamese",
];

export const KNOWN_DIETS = [
  "Gluten Free", "Ketogenic", "Vegetarian", "Lacto-Vegetarian", "Ovo-Vegetarian",
  "Vegan", "Pescetarian", "Paleo", "Primal", "Low FODMAP", "Whole30",
];

export interface ParsedDescriptor {
  cuisine?: string;
  diet?: string;
  query?: string;
}

function findMatch(descriptor: string, options: string[]): string | undefined {
  const lower = descriptor.toLowerCase();
  return options.find((option) => lower.includes(option.toLowerCase()));
}

export function parseDescriptor(descriptor?: string): ParsedDescriptor {
  const trimmed = (descriptor ?? "").trim();
  if (!trimmed) return {};

  const cuisine = findMatch(trimmed, KNOWN_CUISINES);
  const diet = findMatch(trimmed, KNOWN_DIETS);

  let leftover = trimmed;
  if (cuisine) leftover = leftover.replace(new RegExp(cuisine, "i"), "").trim();
  if (diet) leftover = leftover.replace(new RegExp(diet, "i"), "").trim();

  return {
    cuisine,
    diet,
    query: leftover || undefined,
  };
}

export interface SearchIntent {
  cuisine?: string;
  diet?: string;
  query?: string;
}

/** Fills gaps left by the user's descriptor with favorite-derived defaults. Never overrides explicit user intent. */
export function applyFavoriteBias(parsed: ParsedDescriptor): SearchIntent {
  const intent: SearchIntent = { ...parsed };

  if (!intent.cuisine) {
    const favoriteCuisine = mostCommonFavoriteCuisine();
    if (favoriteCuisine) intent.cuisine = favoriteCuisine;
  }

  if (!intent.query) {
    const favoriteIngredients = topFavoriteIngredientNames(2);
    if (favoriteIngredients.length > 0) intent.query = favoriteIngredients.join(" ");
  }

  return intent;
}
