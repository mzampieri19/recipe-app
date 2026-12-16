import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../api/client";
import { ShoppingListGroup } from "../components/ShoppingListGroup";
import type { ShoppingListAisleGroup } from "../types/domain";

export function ShoppingListPage() {
  const { id } = useParams<{ id: string }>();
  const mealPlanId = Number(id);
  const [aisles, setAisles] = useState<ShoppingListAisleGroup[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getShoppingList(mealPlanId)
      .then((res) => setAisles(res.aisles))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load shopping list"));
  }, [mealPlanId]);

  if (error) return <div className="page error">{error}</div>;
  if (!aisles) return <div className="page">Loading shopping list…</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Shopping list</h1>
        <div className="page-header__actions no-print">
          <Link to={`/plan/${mealPlanId}`}>&larr; Back to plan</Link>
          <Link to={`/plan/${mealPlanId}/print/shopping-list`}>Print</Link>
        </div>
      </div>
      <ShoppingListGroup aisles={aisles} />
    </div>
  );
}
