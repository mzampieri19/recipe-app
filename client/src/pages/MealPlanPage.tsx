import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../api/client";
import { RecipeCard } from "../components/RecipeCard";
import { RecipeInstructions } from "../components/RecipeInstructions";
import type { PlannedMeal } from "../types/domain";

export function MealPlanPage() {
  const { id } = useParams<{ id: string }>();
  const mealPlanId = Number(id);
  const [meals, setMeals] = useState<PlannedMeal[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState<number | null>(null);

  useEffect(() => {
    api
      .getMealPlan(mealPlanId)
      .then((res) => setMeals(res.meals))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load meal plan"));
  }, [mealPlanId]);

  async function handleRegenerate(groupIndex: number) {
    setRegenerating(groupIndex);
    try {
      const { meal } = await api.regenerateMeal(mealPlanId, groupIndex);
      setMeals((prev) => {
        if (!prev) return prev;
        const idx = prev.findIndex((m) => m.groupIndex === groupIndex);
        if (idx === -1) return prev;
        const next = [...prev];
        next[idx] = meal;
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate meal");
    } finally {
      setRegenerating(null);
    }
  }

  if (error) return <div className="page error">{error}</div>;
  if (!meals) return <div className="page">Loading plan…</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your meal plan</h1>
        <div className="page-header__actions no-print">
          <Link to={`/plan/${mealPlanId}/shopping-list`}>Shopping list &rarr;</Link>
          <Link to={`/plan/${mealPlanId}/print/recipes`}>Print recipes</Link>
        </div>
      </div>

      {meals.map((meal, i) => (
        <div key={`${meal.groupIndex}-${meal.spoonacularId}-${i}`} className="meal-plan__meal">
          <RecipeCard
            spoonacularId={meal.spoonacularId}
            title={meal.title}
            imageUrl={meal.imageUrl}
            cuisines={meal.cuisines}
            readyInMinutes={meal.readyInMinutes}
          >
            <button
              type="button"
              className="no-print"
              disabled={regenerating === meal.groupIndex}
              onClick={() => handleRegenerate(meal.groupIndex)}
            >
              {regenerating === meal.groupIndex ? "Regenerating…" : "Regenerate this meal"}
            </button>
          </RecipeCard>
          <RecipeInstructions meal={meal} />
        </div>
      ))}
    </div>
  );
}
