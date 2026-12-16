import { Router } from "express";
import { cachedSimilarRecipes } from "../services/cache.js";

export const recipesRouter = Router();

recipesRouter.get("/recipes/:id/similar", async (req, res) => {
  const id = Number(req.params.id);
  try {
    const similar = await cachedSimilarRecipes(id);
    res.json({ similar });
  } catch (error) {
    console.error("Failed to fetch similar recipes", error);
    res.status(502).json({ error: "Failed to fetch similar recipes" });
  }
});
