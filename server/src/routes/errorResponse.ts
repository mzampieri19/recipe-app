import type { Response } from "express";
import { SpoonacularError } from "../spoonacular/client.js";

/**
 * Maps a thrown error to a response. Quota exhaustion gets its own status/message
 * because, unlike a transient upstream failure, retrying won't help until the
 * daily allowance resets.
 */
export function respondWithUpstreamError(res: Response, context: string, error: unknown): void {
  console.error(context, error);

  if (error instanceof SpoonacularError && error.quotaExhausted) {
    res.status(429).json({
      error:
        "The daily Spoonacular API quota has been used up. Recipes already saved still work; new ones can be fetched after the quota resets.",
      quotaExhausted: true,
    });
    return;
  }

  res.status(502).json({ error: `${context}. Please try again.` });
}
