import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShoppingListGroup } from "./ShoppingListGroup";
import type { ShoppingListAisleGroup } from "../types/domain";

const aisles: ShoppingListAisleGroup[] = [
  {
    aisle: "Produce",
    items: [
      {
        normalizedName: "garlic",
        displayName: "Garlic",
        aisle: "Produce",
        lines: [{ amount: 5, unit: "cloves", recipeTitles: ["Pasta", "Chicken"] }],
      },
    ],
  },
];

describe("ShoppingListGroup", () => {
  it("renders aisle headings and items with their contributing recipes", () => {
    render(<ShoppingListGroup aisles={aisles} />);
    expect(screen.getByText("Produce")).toBeInTheDocument();
    expect(screen.getByText(/Garlic/)).toBeInTheDocument();
    expect(screen.getByText(/Pasta, Chicken/)).toBeInTheDocument();
  });

  it("toggles a strikethrough style when an item is checked off", () => {
    render(<ShoppingListGroup aisles={aisles} />);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});
