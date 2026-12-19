import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { HistoryPage } from "./HistoryPage";
import * as api from "../api/client";

vi.mock("../api/client");

describe("HistoryPage", () => {
  it("shows a message when no plans have been generated yet", async () => {
    vi.mocked(api.listHistory).mockResolvedValue({ history: [] });

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("No meal plans generated yet.")).toBeInTheDocument();
  });

  it("lists past plans with a summary of their meal groups and a link to revisit each", async () => {
    vi.mocked(api.listHistory).mockResolvedValue({
      history: [
        {
          id: 7,
          createdAt: "2026-01-01 12:00:00",
          mealGroups: [
            { count: 3, servingsPerMeal: 2, descriptor: "Italian" },
            { count: 2, servingsPerMeal: 1, descriptor: "" },
          ],
          mealCount: 5,
        },
      ],
    });

    render(
      <MemoryRouter>
        <HistoryPage />
      </MemoryRouter>
    );

    const link = await screen.findByRole("link", { name: /5 meals/ });
    expect(link).toHaveAttribute("href", "/plan/7");
    expect(link).toHaveTextContent("Italian");
  });
});
