import type { MealGroup } from "../types/domain";

interface MealGroupRowProps {
  group: MealGroup;
  onChange: (group: MealGroup) => void;
  onRemove: () => void;
  removable: boolean;
}

function NumberStepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
}) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} onClick={() => onChange(Math.max(1, value - 1))}>
        &minus;
      </button>
      <input
        type="number"
        min={1}
        value={value}
        onChange={(e) => onChange(Math.max(1, Number(e.target.value)))}
      />
      <button type="button" aria-label={`Increase ${label.toLowerCase()}`} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

export function MealGroupRow({ group, onChange, onRemove, removable }: MealGroupRowProps) {
  return (
    <div className="meal-group-row">
      <label>
        Meals
        <NumberStepper label="meals" value={group.count} onChange={(count) => onChange({ ...group, count })} />
      </label>
      <label>
        Servings each
        <NumberStepper
          label="servings"
          value={group.servingsPerMeal}
          onChange={(servingsPerMeal) => onChange({ ...group, servingsPerMeal })}
        />
      </label>
      <label className="meal-group-row__descriptor">
        Type of food (optional)
        <input
          type="text"
          placeholder="e.g. Italian, vegetarian, tacos, something spicy"
          value={group.descriptor ?? ""}
          onChange={(e) => onChange({ ...group, descriptor: e.target.value })}
        />
      </label>
      {removable && (
        <button type="button" className="meal-group-row__remove" onClick={onRemove} aria-label="Remove meal group">
          ✕
        </button>
      )}
    </div>
  );
}
