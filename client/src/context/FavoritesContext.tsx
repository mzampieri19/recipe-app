import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import * as api from "../api/client";
import type { FavoriteIngredient, FavoriteRecipe } from "../types/domain";

interface FavoritesContextValue {
  favoriteRecipes: FavoriteRecipe[];
  favoriteIngredients: FavoriteIngredient[];
  favoriteRecipeIds: Set<number>;
  favoriteIngredientNames: Set<string>;
  toggleFavoriteRecipe: (recipe: {
    spoonacularId: number;
    title: string;
    imageUrl: string | null;
    cuisines: string[];
  }) => Promise<void>;
  toggleFavoriteIngredient: (name: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteRecipes, setFavoriteRecipes] = useState<FavoriteRecipe[]>([]);
  const [favoriteIngredients, setFavoriteIngredients] = useState<FavoriteIngredient[]>([]);

  const refresh = useCallback(async () => {
    const [recipesRes, ingredientsRes] = await Promise.all([
      api.listFavoriteRecipes(),
      api.listFavoriteIngredients(),
    ]);
    setFavoriteRecipes(recipesRes.recipes);
    setFavoriteIngredients(ingredientsRes.ingredients);
  }, []);

  useEffect(() => {
    refresh().catch((error) => console.error("Failed to load favorites", error));
  }, [refresh]);

  const favoriteRecipeIds = useMemo(
    () => new Set(favoriteRecipes.map((recipe) => recipe.spoonacularId)),
    [favoriteRecipes]
  );
  const favoriteIngredientNames = useMemo(
    () => new Set(favoriteIngredients.map((ingredient) => ingredient.name)),
    [favoriteIngredients]
  );

  const toggleFavoriteRecipe: FavoritesContextValue["toggleFavoriteRecipe"] = useCallback(
    async (recipe) => {
      if (favoriteRecipeIds.has(recipe.spoonacularId)) {
        await api.removeFavoriteRecipe(recipe.spoonacularId);
      } else {
        await api.addFavoriteRecipe(recipe);
      }
      await refresh();
    },
    [favoriteRecipeIds, refresh]
  );

  const toggleFavoriteIngredient = useCallback(
    async (name: string) => {
      const normalized = name.trim().toLowerCase();
      if (favoriteIngredientNames.has(normalized)) {
        await api.removeFavoriteIngredient(normalized);
      } else {
        await api.addFavoriteIngredient(normalized);
      }
      await refresh();
    },
    [favoriteIngredientNames, refresh]
  );

  const value: FavoritesContextValue = {
    favoriteRecipes,
    favoriteIngredients,
    favoriteRecipeIds,
    favoriteIngredientNames,
    toggleFavoriteRecipe,
    toggleFavoriteIngredient,
    refresh,
  };

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within a FavoritesProvider");
  return context;
}
