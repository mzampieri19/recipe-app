import fs from "node:fs";
import path from "node:path";
import { db } from "./client.js";

export function migrate(): void {
  const schemaPath = path.join(process.cwd(), "src", "db", "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schema);
}
