import type { ReactNode } from "react";
import { useFavorites } from "../context/FavoritesContext";

interface RecipeCardProps {
  spoonacularId: number;
  title: string;
  imageUrl: string | null;
  cuisines: string[];
  readyInMinutes?: number | null;
  children?: ReactNode;
}

export function RecipeCard({
  spoonacularId,
  title,
  imageUrl,
  cuisines,
  readyInMinutes,
  children,
}: RecipeCardProps) {
  const { favoriteRecipeIds, toggleFavoriteRecipe } = useFavorites();
  const isFavorite = favoriteRecipeIds.has(spoonacularId);

  return (
    <div className="recipe-card">
      {imageUrl && <img src={imageUrl} alt={title} className="recipe-card__image" />}
      <div className="recipe-card__body">
        <div className="recipe-card__header">
          <h3>{title}</h3>
          <button
            type="button"
            className={`star-toggle${isFavorite ? " star-toggle--active" : ""} no-print`}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            onClick={() => toggleFavoriteRecipe({ spoonacularId, title, imageUrl, cuisines })}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>
        <div className="recipe-card__meta">
          {cuisines.map((cuisine) => (
            <span key={cuisine} className="pill">
              {cuisine}
            </span>
          ))}
          {readyInMinutes != null && <span className="recipe-card__time">{readyInMinutes} min</span>}
        </div>
        {children}
      </div>
    </div>
  );
}
