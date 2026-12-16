import { describe, expect, it } from "vitest";
import { normalizeIngredientName, scaleIngredient, scalingFactor } from "./scalingService.js";
import type { SpoonacularIngredient } from "../spoonacular/types.js";

function ingredient(overrides: Partial<SpoonacularIngredient> = {}): SpoonacularIngredient {
  return {
    id: 1,
    name: "Flour",
    nameClean: "flour",
    amount: 2,
    unit: "cups",
    aisle: "Baking",
    ...overrides,
  };
}

describe("scalingFactor", () => {
  it("computes requested/source ratio", () => {
    expect(scalingFactor(4, 2)).toBe(2);
    expect(scalingFactor(1, 2)).toBe(0.5);
  });

  it("falls back to 1 when source servings is missing or zero", () => {
    expect(scalingFactor(3, 0)).toBe(1);
  });
});

describe("scaleIngredient", () => {
  it("scales amount linearly and keeps the unit as-is", () => {
    const result = scaleIngredient(ingredient({ amount: 2, unit: "cups" }), 2);
    expect(result.amount).toBe(4);
    expect(result.unit).toBe("cups");
    expect(result.vague).toBe(false);
  });

  it("rounds to two decimal places", () => {
    const result = scaleIngredient(ingredient({ amount: 1, unit: "cups" }), 1 / 3);
    expect(result.amount).toBe(0.33);
  });

  it("treats zero-amount ingredients as vague and does not scale them", () => {
    const result = scaleIngredient(ingredient({ amount: 0, unit: "" }), 5);
    expect(result.vague).toBe(true);
    expect(result.amount).toBeNull();
  });

  it("treats 'to taste' style units as vague regardless of amount", () => {
    const result = scaleIngredient(ingredient({ amount: 1, unit: "pinch" }), 5);
    expect(result.vague).toBe(true);
    expect(result.amount).toBeNull();
  });

  it("falls back to 'Other' aisle when missing", () => {
    const result = scaleIngredient(ingredient({ aisle: undefined }), 1);
    expect(result.aisle).toBe("Other");
  });
});

describe("normalizeIngredientName", () => {
  it("lowercases and trims", () => {
    expect(normalizeIngredientName("  Basil Leaves  ")).toBe("basil leaves");
  });
});
