import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      DB_PATH: ":memory:",
      SPOONACULAR_API_KEY: "test-key",
    },
    server: {
      deps: {
        external: [/^node:/, "node:sqlite"],
      },
    },
  },
});
