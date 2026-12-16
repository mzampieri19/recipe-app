import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { PORT } from "./config.js";
import { migrate } from "./db/migrate.js";
import { favoritesRouter } from "./routes/favorites.js";
import { historyRouter } from "./routes/history.js";
import { mealPlanRouter } from "./routes/mealPlan.js";
import { recipesRouter } from "./routes/recipes.js";
import { shoppingListRouter } from "./routes/shoppingList.js";

migrate();

export const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api", mealPlanRouter);
app.use("/api", shoppingListRouter);
app.use("/api", favoritesRouter);
app.use("/api", recipesRouter);
app.use("/api", historyRouter);

const clientDist = path.join(process.cwd(), "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}
