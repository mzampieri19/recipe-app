import { Router } from "express";
import { getMealPlan } from "../services/mealPlanService.js";
import { buildShoppingList } from "../services/shoppingListService.js";

export const shoppingListRouter = Router();

shoppingListRouter.get("/meal-plan/:id/shopping-list", (req, res) => {
  const id = Number(req.params.id);
  const plan = getMealPlan(id);
  if (!plan) {
    res.status(404).json({ error: "Meal plan not found" });
    return;
  }
  res.json({ aisles: buildShoppingList(plan.meals) });
});
