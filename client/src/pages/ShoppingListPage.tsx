import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import * as api from "../api/client";
import { ShoppingListGroup } from "../components/ShoppingListGroup";
import { Skeleton } from "../components/Skeleton";
import type { ShoppingListAisleGroup } from "../types/domain";

function ShoppingListSkeleton() {
  return (
    <div className="page">
      <Skeleton style={{ height: "2.1rem", width: "220px", marginBottom: "1.5rem" }} />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} style={{ height: "1.5rem", width: "60%", marginBottom: "1rem" }} />
      ))}
    </div>
  );
}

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
  if (!aisles) return <ShoppingListSkeleton />;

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
