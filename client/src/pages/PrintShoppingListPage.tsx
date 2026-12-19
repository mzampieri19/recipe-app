import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as api from "../api/client";
import { PrintLayout } from "../components/PrintLayout";
import type { ShoppingListAisleGroup } from "../types/domain";

export function PrintShoppingListPage() {
  const { id } = useParams<{ id: string }>();
  const mealPlanId = Number(id);
  const [aisles, setAisles] = useState<ShoppingListAisleGroup[] | null>(null);

  useEffect(() => {
    api.getShoppingList(mealPlanId).then((res) => setAisles(res.aisles));
  }, [mealPlanId]);

  if (!aisles) return <div className="page">Loading…</div>;

  return (
    <PrintLayout title="Shopping list" backTo={`/plan/${mealPlanId}/shopping-list`}>
      {aisles.map((group) => (
        <section key={group.aisle} className="print-shopping-list__aisle">
          <h2>{group.aisle}</h2>
          <ul>
            {group.items.map((item) =>
              item.lines.map((line, i) => (
                <li key={`${item.normalizedName}-${i}`}>
                  <span className="print-checkbox" /> {line.amount ?? ""} {line.unit} {item.displayName}
                </li>
              ))
            )}
          </ul>
        </section>
      ))}
    </PrintLayout>
  );
}
