import { useState } from "react";
import * as api from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { RecipeCard } from "../components/RecipeCard";
import { useFavorites } from "../context/FavoritesContext";
import type { SimilarRecipe } from "../types/domain";

export function FavoritesPage() {
  const { favoriteRecipes, favoriteIngredients, toggleFavoriteIngredient } = useFavorites();
  const [similarById, setSimilarById] = useState<Record<number, SimilarRecipe[]>>({});
  const [loadingId, setLoadingId] = useState<number | null>(null);

  async function handleFindSimilar(spoonacularId: number) {
    setLoadingId(spoonacularId);
    try {
      const { similar } = await api.getSimilarRecipes(spoonacularId);
      setSimilarById((prev) => ({ ...prev, [spoonacularId]: similar }));
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="page">
      <h1>Favorites</h1>

      <section>
        <h2>Favorite recipes</h2>
        {favoriteRecipes.length === 0 && (
          <EmptyState
            title="No favorite recipes yet."
            description="Star a recipe from a meal plan to see it here."
          />
        )}
        <div className="recipe-grid">
          {favoriteRecipes.map((recipe) => (
            <div key={recipe.spoonacularId}>
              <RecipeCard
                spoonacularId={recipe.spoonacularId}
                title={recipe.title}
                imageUrl={recipe.imageUrl}
                cuisines={recipe.cuisines}
              >
                <button
                  type="button"
                  disabled={loadingId === recipe.spoonacularId}
                  onClick={() => handleFindSimilar(recipe.spoonacularId)}
                >
                  {loadingId === recipe.spoonacularId ? "Searching…" : "Find similar"}
                </button>
              </RecipeCard>
              {similarById[recipe.spoonacularId] && (
                <ul className="similar-results">
                  {similarById[recipe.spoonacularId].map((similar) => (
                    <li key={similar.id}>
                      {similar.title}
                      {similar.readyInMinutes != null && ` · ${similar.readyInMinutes} min`}
                    </li>
                  ))}
                  {similarById[recipe.spoonacularId].length === 0 && <li>No similar recipes found.</li>}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Favorite ingredients</h2>
        {favoriteIngredients.length === 0 && (
          <EmptyState
            title="No favorite ingredients yet."
            description="Star an ingredient from a recipe to see it here."
          />
        )}
        <ul className="tag-list">
          {favoriteIngredients.map((ingredient) => (
            <li key={ingredient.name} className="tag">
              {ingredient.name}
              <button
                type="button"
                aria-label={`Remove ${ingredient.name} from favorites`}
                onClick={() => toggleFavoriteIngredient(ingredient.name)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
