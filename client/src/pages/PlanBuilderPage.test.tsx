import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PlanBuilderPage } from "./PlanBuilderPage";
import * as api from "../api/client";

vi.mock("../api/client");

describe("PlanBuilderPage", () => {
  beforeEach(() => {
    vi.mocked(api.getFavoritesHints).mockResolvedValue({ cuisine: null, ingredients: [] });
  });

  it("renders a single meal group row by default", async () => {
    render(
      <MemoryRouter>
        <PlanBuilderPage />
      </MemoryRouter>
    );

    expect(await screen.findAllByText("Meals")).toHaveLength(1);
  });

  it("adds another meal group row when clicking the add button", async () => {
    render(
      <MemoryRouter>
        <PlanBuilderPage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByText("+ Add another group of meals"));
    expect(await screen.findAllByText("Meals")).toHaveLength(2);
  });

  it("submits the entered meal groups and generates a plan", async () => {
    vi.mocked(api.generateMealPlan).mockResolvedValue({
      mealPlanId: 123,
      meals: [],
      unresolved: [],
    });

    render(
      <MemoryRouter>
        <PlanBuilderPage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByText("Generate meal plan"));

    await vi.waitFor(() => {
      expect(api.generateMealPlan).toHaveBeenCalledWith([
        { count: 1, servingsPerMeal: 2, descriptor: "" },
      ]);
    });
  });
});
