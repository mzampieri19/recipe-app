import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client";
import { EmptyState } from "../components/EmptyState";
import { Skeleton } from "../components/Skeleton";
import type { MealGroup, MealPlanHistoryEntry } from "../types/domain";

function summarizeGroups(groups: MealGroup[]): string {
  return groups
    .map((group) => {
      const descriptor = group.descriptor?.trim();
      return `${group.count}× (${group.servingsPerMeal} servings)${descriptor ? ` — ${descriptor}` : ""}`;
    })
    .join(", ");
}

function formatDate(isoLike: string): string {
  // SQLite's datetime('now') stores UTC without a timezone suffix.
  return new Date(`${isoLike}Z`).toLocaleString();
}

export function HistoryPage() {
  const [history, setHistory] = useState<MealPlanHistoryEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listHistory()
      .then((res) => setHistory(res.history))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load history"));
  }, []);

  if (error) return <div className="page error">{error}</div>;
  if (!history) {
    return (
      <div className="page">
        <Skeleton style={{ height: "2.1rem", width: "260px", marginBottom: "1.5rem" }} />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} style={{ height: "3.5rem", marginBottom: "0.75rem" }} />
        ))}
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Past meal plans</h1>
      {history.length === 0 && (
        <EmptyState
          title="No meal plans generated yet."
          description="Head to Plan meals to generate your first one."
        />
      )}
      <ul className="history-list">
        {history.map((entry) => (
          <li key={entry.id} className="history-list__item">
            <Link to={`/plan/${entry.id}`}>
              {entry.mealCount} meal{entry.mealCount === 1 ? "" : "s"} — {summarizeGroups(entry.mealGroups)}
            </Link>
            <span className="history-list__date">{formatDate(entry.createdAt)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
