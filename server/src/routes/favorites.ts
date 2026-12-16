import { Router } from "express";
import {
  addFavoriteIngredient,
  addFavoriteRecipe,
  listFavoriteIngredients,
  listFavoriteRecipes,
  mostCommonFavoriteCuisine,
  removeFavoriteIngredient,
  removeFavoriteRecipe,
  topFavoriteIngredientNames,
} from "../services/favoritesService.js";

export const favoritesRouter = Router();

favoritesRouter.get("/favorites/recipes", (_req, res) => {
  res.json({ recipes: listFavoriteRecipes() });
});

favoritesRouter.post("/favorites/recipes", (req, res) => {
  const { spoonacularId, title, imageUrl, cuisines } = req.body ?? {};
  if (typeof spoonacularId !== "number" || typeof title !== "string") {
    res.status(400).json({ error: "spoonacularId (number) and title (string) are required" });
    return;
  }
  addFavoriteRecipe({
    spoonacularId,
    title,
    imageUrl: typeof imageUrl === "string" ? imageUrl : null,
    cuisines: Array.isArray(cuisines) ? cuisines : [],
  });
  res.status(201).json({ ok: true });
});

favoritesRouter.delete("/favorites/recipes/:spoonacularId", (req, res) => {
  removeFavoriteRecipe(Number(req.params.spoonacularId));
  res.status(204).end();
});

favoritesRouter.get("/favorites/ingredients", (_req, res) => {
  res.json({ ingredients: listFavoriteIngredients() });
});

favoritesRouter.post("/favorites/ingredients", (req, res) => {
  const { name } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    res.status(400).json({ error: "name (string) is required" });
    return;
  }
  addFavoriteIngredient(name);
  res.status(201).json({ ok: true });
});

favoritesRouter.delete("/favorites/ingredients/:name", (req, res) => {
  removeFavoriteIngredient(req.params.name);
  res.status(204).end();
});

favoritesRouter.get("/favorites/hints", (_req, res) => {
  res.json({
    cuisine: mostCommonFavoriteCuisine() ?? null,
    ingredients: topFavoriteIngredientNames(2),
  });
});
