import { describe, expect, it } from "vitest";
import { buildShoppingList } from "./shoppingListService.js";
import type { PlannedMeal, ScaledIngredient } from "../types/domain.js";

function scaled(overrides: Partial<ScaledIngredient>): ScaledIngredient {
  return {
    name: "Garlic",
    normalizedName: "garlic",
    amount: 2,
    unit: "cloves",
    aisle: "Produce",
    vague: false,
    ...overrides,
  };
}

function meal(title: string, ingredients: ScaledIngredient[]): PlannedMeal {
  return {
    groupIndex: 0,
    spoonacularId: 1,
    title,
    imageUrl: null,
    cuisines: [],
    requestedServings: 2,
    sourceServings: 2,
    ingredients,
    instructions: [],
    readyInMinutes: null,
  };
}

describe("buildShoppingList", () => {
  it("sums amounts for the same ingredient and unit across meals", () => {
    const meals = [
      meal("Pasta Primavera", [scaled({ amount: 2, unit: "cloves" })]),
      meal("Garlic Chicken", [scaled({ amount: 3, unit: "cloves" })]),
    ];

    const aisles = buildShoppingList(meals);
    const garlic = aisles[0].items.find((item) => item.normalizedName === "garlic");

    expect(garlic?.lines).toHaveLength(1);
    expect(garlic?.lines[0].amount).toBe(5);
    expect(garlic?.lines[0].recipeTitles).toEqual(["Garlic Chicken", "Pasta Primavera"]);
  });

  it("keeps separate lines when units differ for the same ingredient", () => {
    const meals = [
      meal("Pasta Primavera", [scaled({ amount: 2, unit: "cloves" })]),
      meal("Garlic Chicken", [scaled({ amount: 10, unit: "g" })]),
    ];

    const aisles = buildShoppingList(meals);
    const garlic = aisles[0].items.find((item) => item.normalizedName === "garlic");

    expect(garlic?.lines).toHaveLength(2);
    const units = garlic?.lines.map((line) => line.unit).sort();
    expect(units).toEqual(["cloves", "g"]);
  });

  it("groups items by aisle and sorts aisles/items alphabetically", () => {
    const meals = [
      meal("Soup", [
        scaled({ name: "Zucchini", normalizedName: "zucchini", aisle: "Produce", unit: "whole" }),
        scaled({ name: "Chicken Broth", normalizedName: "chicken broth", aisle: "Canned", unit: "cups" }),
      ]),
    ];

    const aisles = buildShoppingList(meals);
    expect(aisles.map((group) => group.aisle)).toEqual(["Canned", "Produce"]);
    expect(aisles[1].items.map((item) => item.displayName)).toEqual(["Zucchini"]);
  });

  it("does not sum vague (null amount) ingredients but still lists them", () => {
    const meals = [
      meal("Soup", [scaled({ amount: null, unit: "", vague: true, name: "Salt", normalizedName: "salt" })]),
      meal("Stew", [scaled({ amount: null, unit: "", vague: true, name: "Salt", normalizedName: "salt" })]),
    ];

    const aisles = buildShoppingList(meals);
    const salt = aisles[0].items.find((item) => item.normalizedName === "salt");
    expect(salt?.lines).toHaveLength(1);
    expect(salt?.lines[0].amount).toBeNull();
    expect(salt?.lines[0].recipeTitles).toEqual(["Soup", "Stew"]);
  });
});
