import { Router } from "express";
import { db } from "../db/client.js";
import type { MealGroup, MealPlanHistoryEntry, PlannedMeal } from "../types/domain.js";

export const historyRouter = Router();

historyRouter.get("/meal-plans", (_req, res) => {
  const rows = db
    .prepare("SELECT id, created_at, meal_groups_json, plan_json FROM meal_plans ORDER BY created_at DESC")
    .all() as unknown as { id: number; created_at: string; meal_groups_json: string; plan_json: string }[];

  const history: MealPlanHistoryEntry[] = rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    mealGroups: JSON.parse(row.meal_groups_json) as MealGroup[],
    mealCount: (JSON.parse(row.plan_json) as PlannedMeal[]).length,
  }));

  res.json({ history });
});
