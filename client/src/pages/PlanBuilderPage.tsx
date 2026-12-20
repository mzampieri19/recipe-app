import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../api/client";
import { MealGroupRow } from "../components/MealGroupForm";
import type { MealGroup } from "../types/domain";

function defaultGroup(): MealGroup {
  return { count: 1, servingsPerMeal: 2, descriptor: "" };
}

export function PlanBuilderPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<MealGroup[]>([defaultGroup()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState<{ cuisine: string | null; ingredients: string[] } | null>(null);

  useEffect(() => {
    api
      .getFavoritesHints()
      .then(setHint)
      .catch(() => setHint(null));
  }, []);

  function updateGroup(index: number, group: MealGroup) {
    setGroups((prev) => prev.map((g, i) => (i === index ? group : g)));
  }

  function removeGroup(index: number) {
    setGroups((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.generateMealPlan(groups);
      navigate(`/plan/${result.mealPlanId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate meal plan");
    } finally {
      setSubmitting(false);
    }
  }

  const hintText =
    hint && (hint.cuisine || hint.ingredients.length > 0)
      ? `Leaving a descriptor blank will lean toward your favorites: ${[hint.cuisine, ...hint.ingredients]
          .filter(Boolean)
          .join(", ")}`
      : null;

  return (
    <div className="page">
      <h1>Plan your meals</h1>
      <p>
        Tell us how many meals you want to cook, how many people each one feeds, and optionally
        what kind of food you're in the mood for.
      </p>
      {hintText && <p className="hint">{hintText}</p>}

      <form onSubmit={handleSubmit}>
        {groups.map((group, index) => (
          <MealGroupRow
            key={index}
            group={group}
            onChange={(g) => updateGroup(index, g)}
            onRemove={() => removeGroup(index)}
            removable={groups.length > 1}
          />
        ))}

        <button
          type="button"
          className="btn-secondary"
          onClick={() => setGroups((prev) => [...prev, defaultGroup()])}
        >
          + Add another group of meals
        </button>

        {error && <p className="error">{error}</p>}

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? "Generating plan…" : "Generate meal plan"}
          </button>
        </div>
      </form>
    </div>
  );
}
