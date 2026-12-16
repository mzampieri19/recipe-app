import "dotenv/config";
import path from "node:path";

export const PORT = Number(process.env.PORT) || 5174;
export const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY || "";
export const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), "data", "app.db");

if (!SPOONACULAR_API_KEY && process.env.NODE_ENV !== "test") {
  console.warn(
    "[config] SPOONACULAR_API_KEY is not set. Set it in a .env file (see .env.example)."
  );
}
