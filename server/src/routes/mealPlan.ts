import { Router } from "express";
import { generateMealPlan, getMealPlan, regenerateMeal } from "../services/mealPlanService.js";
import type { MealGroup } from "../types/domain.js";

export const mealPlanRouter = Router();

function isValidMealGroups(value: unknown): value is MealGroup[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (group) =>
        typeof group === "object" &&
        group !== null &&
        typeof (group as MealGroup).count === "number" &&
        (group as MealGroup).count > 0 &&
        typeof (group as MealGroup).servingsPerMeal === "number" &&
        (group as MealGroup).servingsPerMeal > 0
    )
  );
}

mealPlanRouter.post("/meal-plan", async (req, res) => {
  const { mealGroups } = req.body ?? {};
  if (!isValidMealGroups(mealGroups)) {
    res.status(400).json({ error: "mealGroups must be a non-empty array of {count, servingsPerMeal, descriptor?}" });
    return;
  }

  try {
    const result = await generateMealPlan(mealGroups);
    res.json(result);
  } catch (error) {
    console.error("Failed to generate meal plan", error);
    res.status(502).json({ error: "Failed to generate meal plan. Please try again." });
  }
});

mealPlanRouter.get("/meal-plan/:id", (req, res) => {
  const id = Number(req.params.id);
  const plan = getMealPlan(id);
  if (!plan) {
    res.status(404).json({ error: "Meal plan not found" });
    return;
  }
  res.json(plan);
});

mealPlanRouter.post("/meal-plan/:id/regenerate-meal", async (req, res) => {
  const id = Number(req.params.id);
  const groupIndex = Number(req.body?.groupIndex);
  if (!Number.isInteger(groupIndex)) {
    res.status(400).json({ error: "groupIndex is required" });
    return;
  }

  try {
    const meal = await regenerateMeal(id, groupIndex);
    if (!meal) {
      res.status(404).json({ error: "Could not regenerate meal for that plan/group" });
      return;
    }
    res.json({ meal });
  } catch (error) {
    console.error("Failed to regenerate meal", error);
    res.status(502).json({ error: "Failed to regenerate meal. Please try again." });
  }
});
