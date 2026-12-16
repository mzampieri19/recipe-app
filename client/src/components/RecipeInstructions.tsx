import { useFavorites } from "../context/FavoritesContext";
import type { PlannedMeal } from "../types/domain";

function formatAmount(amount: number | null): string {
  if (amount === null) return "";
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

export function RecipeInstructions({ meal }: { meal: PlannedMeal }) {
  const { favoriteIngredientNames, toggleFavoriteIngredient } = useFavorites();

  return (
    <div className="recipe-instructions">
      <section>
        <h4>Ingredients (for {meal.requestedServings} servings)</h4>
        <ul className="ingredient-list">
          {meal.ingredients.map((ingredient) => {
            const isFavorite = favoriteIngredientNames.has(ingredient.normalizedName);
            return (
              <li key={ingredient.normalizedName}>
                <button
                  type="button"
                  className={`star-toggle star-toggle--small${isFavorite ? " star-toggle--active" : ""} no-print`}
                  aria-label={isFavorite ? "Remove ingredient from favorites" : "Favorite this ingredient"}
                  onClick={() => toggleFavoriteIngredient(ingredient.normalizedName)}
                >
                  {isFavorite ? "★" : "☆"}
                </button>
                {ingredient.vague ? (
                  <span>
                    {ingredient.name} <em>(to taste)</em>
                  </span>
                ) : (
                  <span>
                    {formatAmount(ingredient.amount)} {ingredient.unit} {ingredient.name}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h4>Instructions</h4>
        <ol className="instruction-list">
          {meal.instructions.map((step) => (
            <li key={step.number}>{step.step}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
