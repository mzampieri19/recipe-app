import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { DB_PATH } from "../config.js";

// Loaded via process.getBuiltinModule (not a static/dynamic import) so bundlers/test
// runners that don't yet recognize "node:sqlite" as a builtin don't try to resolve it as a package.
const sqlite = process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");

function openDatabase(): DatabaseSyncType {
  if (DB_PATH !== ":memory:") {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }
  const database = new sqlite.DatabaseSync(DB_PATH);
  database.exec("PRAGMA journal_mode = WAL");
  return database;
}

export const db = openDatabase();
