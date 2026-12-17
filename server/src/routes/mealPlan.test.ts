import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../spoonacular/client.js", async (importOriginal) => ({
  // Keep the real SpoonacularError class so `instanceof` checks in error handling still work.
  ...(await importOriginal<typeof import("../spoonacular/client.js")>()),
  complexSearch: vi.fn(async (params: { number: number }) => ({
    results: Array.from({ length: params.number }, (_, i) => ({
      id: i + 1,
      title: `Mock Recipe ${i + 1}`,
      image: `https://example.com/${i + 1}.jpg`,
    })),
    totalResults: params.number,
  })),
  getRecipeInformation: vi.fn(async (id: number) => ({
    id,
    title: `Mock Recipe ${id}`,
    image: `https://example.com/${id}.jpg`,
    servings: 2,
    readyInMinutes: 20,
    cuisines: ["Italian"],
    diets: [],
    extendedIngredients: [
      { id: 1, name: "Flour", nameClean: "flour", amount: 2, unit: "cups", aisle: "Baking" },
      { id: 2, name: "Salt", nameClean: "salt", amount: 0, unit: "", aisle: "Spices" },
    ],
    analyzedInstructions: [
      {
        name: "",
        steps: [
          { number: 1, step: "Mix ingredients." },
          { number: 2, step: "Cook for 10 minutes." },
        ],
      },
    ],
  })),
  getSimilarRecipes: vi.fn(async (id: number) => [
    { id: id + 100, title: "Similar Recipe", readyInMinutes: 15, servings: 2 },
  ]),
}));

const { app } = await import("../index.js");
const { complexSearch, SpoonacularError } = await import("../spoonacular/client.js");

describe("POST /api/meal-plan", () => {
  it("rejects an empty mealGroups payload", async () => {
    const response = await request(app).post("/api/meal-plan").send({ mealGroups: [] });
    expect(response.status).toBe(400);
  });

  it("generates a plan with the requested number of meals, scaled to servings", async () => {
    const response = await request(app)
      .post("/api/meal-plan")
      .send({
        mealGroups: [
          { count: 3, servingsPerMeal: 2, descriptor: "Italian" },
          { count: 2, servingsPerMeal: 1, descriptor: "" },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.meals).toHaveLength(5);
    expect(response.body.unresolved).toEqual([]);

    const firstMeal = response.body.meals[0];
    // servings 2 requested, recipe source servings is 2 -> factor 1 -> amount unchanged
    expect(firstMeal.ingredients[0].amount).toBe(2);

    const oneServingMeal = response.body.meals.find((meal: { requestedServings: number }) => meal.requestedServings === 1);
    // source servings 2, requested 1 -> factor 0.5 -> 2 * 0.5 = 1
    expect(oneServingMeal.ingredients[0].amount).toBe(1);
  });
});

describe("GET /api/meal-plan/:id", () => {
  it("returns 404 for an unknown plan", async () => {
    const response = await request(app).get("/api/meal-plan/999999");
    expect(response.status).toBe(404);
  });

  it("returns a previously generated plan", async () => {
    const created = await request(app)
      .post("/api/meal-plan")
      .send({ mealGroups: [{ count: 1, servingsPerMeal: 2 }] });

    const fetched = await request(app).get(`/api/meal-plan/${created.body.mealPlanId}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.meals).toHaveLength(1);
  });
});

describe("GET /api/meal-plan/:id/shopping-list", () => {
  it("consolidates ingredients across all meals in the plan", async () => {
    const created = await request(app)
      .post("/api/meal-plan")
      .send({
        mealGroups: [{ count: 2, servingsPerMeal: 2 }],
      });

    const response = await request(app).get(`/api/meal-plan/${created.body.mealPlanId}/shopping-list`);
    expect(response.status).toBe(200);

    const bakingAisle = response.body.aisles.find((group: { aisle: string }) => group.aisle === "Baking");
    const flour = bakingAisle.items.find((item: { normalizedName: string }) => item.normalizedName === "flour");
    // both mock recipes contribute 2 cups flour each -> summed to 4
    expect(flour.lines[0].amount).toBe(4);
  });
});

describe("Spoonacular quota exhaustion", () => {
  beforeEach(async () => {
    // Earlier tests populate the search cache, which would short-circuit the
    // upstream call we're trying to force into failing here.
    const { db } = await import("../db/client.js");
    db.exec("DELETE FROM search_cache");
  });

  afterEach(() => {
    vi.mocked(complexSearch).mockReset();
  });

  it("returns a distinct 429 + quotaExhausted flag when the daily quota is spent", async () => {
    vi.mocked(complexSearch).mockRejectedValue(
      new SpoonacularError("Your daily points limit has been reached.", 402, true)
    );

    const response = await request(app)
      .post("/api/meal-plan")
      .send({ mealGroups: [{ count: 1, servingsPerMeal: 2 }] });

    expect(response.status).toBe(429);
    expect(response.body.quotaExhausted).toBe(true);
    expect(response.body.error).toMatch(/quota/i);
  });

  it("still returns 502 for other upstream failures", async () => {
    vi.mocked(complexSearch).mockRejectedValue(
      new SpoonacularError("Internal server error", 500, false)
    );

    const response = await request(app)
      .post("/api/meal-plan")
      .send({ mealGroups: [{ count: 1, servingsPerMeal: 2 }] });

    expect(response.status).toBe(502);
    expect(response.body.quotaExhausted).toBeUndefined();
  });
});
