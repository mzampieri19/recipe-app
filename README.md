# Recipe Meal Planner

Tell it how many meals you want to cook, how many people each one feeds, and
(optionally) what kind of food you're after — it generates a full meal plan
using the [Spoonacular](https://spoonacular.com/food-api) recipe API: scaled
ingredient lists, step-by-step instructions, a consolidated shopping list, and
printable views. Favoriting recipes/ingredients nudges future plans toward
what you like.

No accounts — this is a single shared instance (favorites/history are global
to whoever is using the deployment).

## Stack

- **Client**: React + Vite + TypeScript, React Router
- **Server**: Node + Express + TypeScript
- **Data**: SQLite via Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) module (no native build step required) — requires **Node >= 24**
- **Recipes**: [Spoonacular API](https://spoonacular.com/food-api) (free tier is ~50 points/day), with a local read-through cache to stay within quota

## Setup

```bash
npm install
cp .env.example .env
# edit .env and set SPOONACULAR_API_KEY to your own key
```

## Development

```bash
npm run dev
```

Runs the client (Vite dev server, http://localhost:5173) and the API server
(http://localhost:5174) together; the client dev server proxies `/api` to the
backend.

## Testing

```bash
npm test          # server unit/integration tests + client component tests
npm run typecheck # typecheck both workspaces
```

Server tests mock the Spoonacular client, so they run offline and don't
consume API quota.

## Production build & run

```bash
npm run build
npm start
```

`npm start` runs the Express server, which also serves the built client from
`client/dist`, so the whole app is one process on one port (`PORT`, default
`5174`).

## Deployment (Render)

This repo includes a `render.yaml` Blueprint for [Render](https://render.com):

1. Push this repo to GitHub.
2. In Render, create a new Blueprint and point it at the repo — it picks up `render.yaml` automatically.
3. Set the `SPOONACULAR_API_KEY` environment variable in the Render dashboard (marked `sync: false` so it isn't stored in the repo).

By default it deploys on Render's **free** plan, which has an ephemeral
filesystem — the SQLite database (favorites + meal plan history) resets on
every restart/redeploy. To persist data across restarts, upgrade to a paid
plan and add a persistent disk; see the comments in `render.yaml` for the
exact config.

## Project layout

```
server/   Express API, SQLite storage, Spoonacular integration
client/   React UI (plan builder, meal plan, shopping list, favorites, print views)
```

See `server/src/services/` for the core logic: meal plan generation
(`mealPlanService.ts`), favorite-based search biasing (`biasService.ts`),
ingredient scaling (`scalingService.ts`), and shopping list consolidation
(`shoppingListService.ts`).
