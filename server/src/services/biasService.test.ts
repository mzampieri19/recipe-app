import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./favoritesService.js", () => ({
  mostCommonFavoriteCuisine: vi.fn(),
  topFavoriteIngredientNames: vi.fn(),
}));

import { mostCommonFavoriteCuisine, topFavoriteIngredientNames } from "./favoritesService.js";
import { applyFavoriteBias, parseDescriptor } from "./biasService.js";

describe("parseDescriptor", () => {
  it("returns an empty intent for a blank descriptor", () => {
    expect(parseDescriptor("")).toEqual({});
    expect(parseDescriptor(undefined)).toEqual({});
  });

  it("extracts a known cuisine", () => {
    expect(parseDescriptor("Italian")).toMatchObject({ cuisine: "Italian" });
  });

  it("extracts a known diet", () => {
    expect(parseDescriptor("Vegetarian")).toMatchObject({ diet: "Vegetarian" });
  });

  it("puts leftover free text into query", () => {
    const parsed = parseDescriptor("something spicy");
    expect(parsed.cuisine).toBeUndefined();
    expect(parsed.diet).toBeUndefined();
    expect(parsed.query).toBe("something spicy");
  });

  it("extracts cuisine and diet together, leaving the rest as query", () => {
    const parsed = parseDescriptor("spicy Italian Vegetarian");
    expect(parsed.cuisine).toBe("Italian");
    expect(parsed.diet).toBe("Vegetarian");
    expect(parsed.query).toBe("spicy");
  });
});

describe("applyFavoriteBias", () => {
  beforeEach(() => {
    vi.mocked(mostCommonFavoriteCuisine).mockReset();
    vi.mocked(topFavoriteIngredientNames).mockReset();
  });

  it("fills in cuisine and query from favorites when the user left them blank", () => {
    vi.mocked(mostCommonFavoriteCuisine).mockReturnValue("Thai");
    vi.mocked(topFavoriteIngredientNames).mockReturnValue(["basil", "lime"]);

    const intent = applyFavoriteBias({});
    expect(intent.cuisine).toBe("Thai");
    expect(intent.query).toBe("basil lime");
  });

  it("never overrides an explicit user cuisine/query", () => {
    vi.mocked(mostCommonFavoriteCuisine).mockReturnValue("Thai");
    vi.mocked(topFavoriteIngredientNames).mockReturnValue(["basil"]);

    const intent = applyFavoriteBias({ cuisine: "Italian", query: "spicy" });
    expect(intent.cuisine).toBe("Italian");
    expect(intent.query).toBe("spicy");
  });

  it("leaves intent untouched when there are no favorites", () => {
    vi.mocked(mostCommonFavoriteCuisine).mockReturnValue(undefined);
    vi.mocked(topFavoriteIngredientNames).mockReturnValue([]);

    const intent = applyFavoriteBias({});
    expect(intent.cuisine).toBeUndefined();
    expect(intent.query).toBeUndefined();
  });
});
