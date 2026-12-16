import type {
  PlannedMeal,
  ShoppingListAisleGroup,
  ShoppingListItem,
  ShoppingListLine,
} from "../types/domain.js";

interface MutableLine extends ShoppingListLine {
  recipeTitleSet: Set<string>;
}

interface MutableItem {
  displayName: string;
  aisle: string;
  linesByUnit: Map<string, MutableLine>;
}

export function buildShoppingList(meals: PlannedMeal[]): ShoppingListAisleGroup[] {
  const itemsByName = new Map<string, MutableItem>();

  for (const meal of meals) {
    for (const ingredient of meal.ingredients) {
      const unitKey = ingredient.unit.toLowerCase().trim();

      let item = itemsByName.get(ingredient.normalizedName);
      if (!item) {
        item = { displayName: ingredient.name, aisle: ingredient.aisle, linesByUnit: new Map() };
        itemsByName.set(ingredient.normalizedName, item);
      }

      const existingLine = item.linesByUnit.get(unitKey);
      if (existingLine) {
        existingLine.amount =
          existingLine.amount !== null && ingredient.amount !== null
            ? Math.round((existingLine.amount + ingredient.amount) * 100) / 100
            : null;
        existingLine.recipeTitleSet.add(meal.title);
      } else {
        item.linesByUnit.set(unitKey, {
          amount: ingredient.amount,
          unit: ingredient.unit,
          recipeTitleSet: new Set([meal.title]),
          recipeTitles: [],
        });
      }
    }
  }

  const items: ShoppingListItem[] = Array.from(itemsByName.entries()).map(
    ([normalizedName, item]) => ({
      normalizedName,
      displayName: item.displayName,
      aisle: item.aisle,
      lines: Array.from(item.linesByUnit.values()).map((line) => ({
        amount: line.amount,
        unit: line.unit,
        recipeTitles: Array.from(line.recipeTitleSet).sort(),
      })),
    })
  );

  const groupsByAisle = new Map<string, ShoppingListItem[]>();
  for (const item of items) {
    const group = groupsByAisle.get(item.aisle) ?? [];
    group.push(item);
    groupsByAisle.set(item.aisle, group);
  }

  return Array.from(groupsByAisle.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([aisle, groupItems]) => ({
      aisle,
      items: groupItems.sort((a, b) => a.displayName.localeCompare(b.displayName)),
    }));
}
