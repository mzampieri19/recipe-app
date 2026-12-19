import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// dotenv's default import loads ".env" relative to process.cwd(), but npm workspace
// scripts (e.g. `npm run dev -w server`) run with cwd set to server/, not the repo
// root where .env actually lives. Resolve relative to this file instead so it works
// regardless of which directory the process was launched from.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
loadEnv({ path: path.join(repoRoot, ".env") });

export const PORT = Number(process.env.PORT) || 5174;
export const SPOONACULAR_API_KEY = process.env.SPOONACULAR_API_KEY || "";
export const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), "data", "app.db");

if (!SPOONACULAR_API_KEY && process.env.NODE_ENV !== "test") {
  console.warn(
    "[config] SPOONACULAR_API_KEY is not set. Set it in a .env file (see .env.example)."
  );
}
