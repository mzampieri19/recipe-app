CREATE TABLE IF NOT EXISTS favorite_recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  spoonacular_id INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  image_url TEXT,
  cuisines TEXT,
  favorited_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS favorite_ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  favorited_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS meal_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  meal_groups_json TEXT NOT NULL,
  plan_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recipe_cache (
  spoonacular_id INTEGER PRIMARY KEY,
  fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
  response_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS search_cache (
  cache_key TEXT PRIMARY KEY,
  fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
  response_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS similar_cache (
  source_spoonacular_id INTEGER PRIMARY KEY,
  fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
  response_json TEXT NOT NULL
);
