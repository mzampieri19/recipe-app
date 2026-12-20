import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../api/client";
import { RecipeCard } from "../components/RecipeCard";
import { RecipeInstructions } from "../components/RecipeInstructions";
import { Skeleton } from "../components/Skeleton";
import { useToast } from "../context/ToastContext";
import type { PlannedMeal } from "../types/domain";

function MealPlanSkeleton() {
  return (
    <div className="page">
      <Skeleton style={{ height: "2.1rem", width: "260px", marginBottom: "1.5rem" }} />
      <Skeleton style={{ height: "320px", borderRadius: "var(--radius-lg)", marginBottom: "1.5rem" }} />
      <Skeleton style={{ height: "320px", borderRadius: "var(--radius-lg)" }} />
    </div>
  );
}

export function MealPlanPage() {
  const { id } = useParams<{ id: string }>();
  const mealPlanId = Number(id);
  const { showToast } = useToast();
  const [meals, setMeals] = useState<PlannedMeal[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState<number | null>(null);
  const [requestText, setRequestText] = useState<Record<number, string>>({});

  useEffect(() => {
    api
      .getMealPlan(mealPlanId)
      .then((res) => setMeals(res.meals))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load meal plan"));
  }, [mealPlanId]);

  async function handleRegenerate(mealIndex: number) {
    setRegenerating(mealIndex);
    setError(null);
    try {
      const { meal } = await api.regenerateMeal(mealPlanId, mealIndex, requestText[mealIndex]);
      setMeals((prev) => {
        if (!prev) return prev;
        const next = [...prev];
        next[mealIndex] = meal;
        return next;
      });
      showToast("Meal updated");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to regenerate meal");
    } finally {
      setRegenerating(null);
    }
  }

  if (error) return <div className="page error">{error}</div>;
  if (!meals) return <MealPlanSkeleton />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your meal plan</h1>
        <div className="page-header__actions no-print">
          <Link to={`/plan/${mealPlanId}/shopping-list`}>Shopping list &rarr;</Link>
          <Link to={`/plan/${mealPlanId}/print/recipes`}>Print recipes</Link>
        </div>
      </div>

      {meals.map((meal) => (
        <div key={meal.mealIndex} className="meal-plan__meal">
          <RecipeCard
            spoonacularId={meal.spoonacularId}
            title={meal.title}
            imageUrl={meal.imageUrl}
            cuisines={meal.cuisines}
            readyInMinutes={meal.readyInMinutes}
          >
            <div className="meal-plan__regenerate no-print">
              <input
                type="text"
                placeholder="Craving something specific? (e.g. tacos)"
                value={requestText[meal.mealIndex] ?? ""}
                onChange={(e) =>
                  setRequestText((prev) => ({ ...prev, [meal.mealIndex]: e.target.value }))
                }
              />
              <button
                type="button"
                disabled={regenerating === meal.mealIndex}
                onClick={() => handleRegenerate(meal.mealIndex)}
              >
                {regenerating === meal.mealIndex
                  ? "Regenerating…"
                  : requestText[meal.mealIndex]
                    ? "Replace this meal"
                    : "Regenerate this meal"}
              </button>
            </div>
          </RecipeCard>
          <RecipeInstructions meal={meal} />
        </div>
      ))}
    </div>
  );
}
