import { useState } from "react";
import type { ShoppingListAisleGroup } from "../types/domain";

function formatAmount(amount: number | null): string {
  if (amount === null) return "";
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export function ShoppingListGroup({ aisles }: { aisles: ShoppingListAisleGroup[] }) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  function toggle(key: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="shopping-list">
      {aisles.map((group) => (
        <section key={group.aisle} className="shopping-list__aisle">
          <h3>{group.aisle}</h3>
          <ul>
            {group.items.map((item) =>
              item.lines.map((line, lineIndex) => {
                const key = `${item.normalizedName}__${line.unit}__${lineIndex}`;
                return (
                  <li key={key} className="shopping-list__item">
                    <label>
                      <input
                        type="checkbox"
                        className="no-print"
                        checked={checked.has(key)}
                        onChange={() => toggle(key)}
                      />
                      <span className={checked.has(key) ? "shopping-list__item--checked" : ""}>
                        {formatAmount(line.amount)} {line.unit} {item.displayName}
                        <span className="shopping-list__recipes">
                          {" "}
                          ({line.recipeTitles.join(", ")})
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
