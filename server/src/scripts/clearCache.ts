import { db } from "../db/client.js";

db.exec("DELETE FROM recipe_cache; DELETE FROM search_cache; DELETE FROM similar_cache;");
console.log("Cleared recipe_cache, search_cache, and similar_cache.");
