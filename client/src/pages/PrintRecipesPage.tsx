import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as api from "../api/client";
import { PrintLayout } from "../components/PrintLayout";
import type { PlannedMeal } from "../types/domain";

export function PrintRecipesPage() {
  const { id } = useParams<{ id: string }>();
  const mealPlanId = Number(id);
  const [meals, setMeals] = useState<PlannedMeal[] | null>(null);

  useEffect(() => {
    api.getMealPlan(mealPlanId).then((res) => setMeals(res.meals));
  }, [mealPlanId]);

  if (!meals) return <div className="page">Loading…</div>;

  return (
    <PrintLayout title="Recipes" backTo={`/plan/${mealPlanId}`}>
      {meals.map((meal, i) => (
        <section key={`${meal.spoonacularId}-${i}`} className="recipe-section">
          <h2>
            {meal.title} <small>({meal.requestedServings} servings)</small>
          </h2>
          <h3>Ingredients</h3>
          <ul>
            {meal.ingredients.map((ingredient) => (
              <li key={ingredient.normalizedName}>
                {ingredient.vague
                  ? `${ingredient.name} (to taste)`
                  : `${ingredient.amount ?? ""} ${ingredient.unit} ${ingredient.name}`}
              </li>
            ))}
          </ul>
          <h3>Instructions</h3>
          <ol>
            {meal.instructions.map((step) => (
              <li key={step.number}>{step.step}</li>
            ))}
          </ol>
        </section>
      ))}
    </PrintLayout>
  );
}
