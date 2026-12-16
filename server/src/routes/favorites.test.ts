import { describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "../index.js";

describe("favorite recipes", () => {
  it("adds, lists, and removes a favorite recipe", async () => {
    await request(app)
      .post("/api/favorites/recipes")
      .send({ spoonacularId: 42, title: "Mock Pasta", imageUrl: null, cuisines: ["Italian"] })
      .expect(201);

    const listed = await request(app).get("/api/favorites/recipes");
    expect(listed.body.recipes).toHaveLength(1);
    expect(listed.body.recipes[0].spoonacularId).toBe(42);

    await request(app).delete("/api/favorites/recipes/42").expect(204);
    const afterDelete = await request(app).get("/api/favorites/recipes");
    expect(afterDelete.body.recipes).toHaveLength(0);
  });

  it("rejects invalid payloads", async () => {
    await request(app).post("/api/favorites/recipes").send({}).expect(400);
  });
});

describe("favorite ingredients", () => {
  it("adds, lists, and removes a favorite ingredient", async () => {
    await request(app).post("/api/favorites/ingredients").send({ name: "Basil" }).expect(201);

    const listed = await request(app).get("/api/favorites/ingredients");
    expect(listed.body.ingredients.map((ingredient: { name: string }) => ingredient.name)).toContain("basil");

    await request(app).delete("/api/favorites/ingredients/basil").expect(204);
    const afterDelete = await request(app).get("/api/favorites/ingredients");
    expect(afterDelete.body.ingredients).toHaveLength(0);
  });
});

describe("GET /api/favorites/hints", () => {
  it("reflects favorited cuisine and ingredients", async () => {
    await request(app)
      .post("/api/favorites/recipes")
      .send({ spoonacularId: 7, title: "Mock Thai", imageUrl: null, cuisines: ["Thai"] });
    await request(app).post("/api/favorites/ingredients").send({ name: "lime" });

    const hints = await request(app).get("/api/favorites/hints");
    expect(hints.body.cuisine).toBe("Thai");
    expect(hints.body.ingredients).toContain("lime");
  });
});
