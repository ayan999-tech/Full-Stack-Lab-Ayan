import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { ProductCard } from "../../src/features/products/components/ProductCard.jsx";
import { CategoryCard } from "../../src/features/categories/components/CategoryCard.jsx";
import { AppProviders } from "../../src/app/AppProviders.jsx";

describe("catalog cards", () => {
  it("shows backend product fields and links by identifier without invented sale data", () => {
    const product = {
      id: "lamp-7",
      name: "Desk Lamp",
      category: "Workspace",
      description: "A warm reading light.",
      price: 36,
      stock: 0,
      imageUrl: "https://example.test/lamp.jpg",
      isFeatured: false,
    };
    render(
      <AppProviders>
        <MemoryRouter>
          <ProductCard product={product} />
        </MemoryRouter>
      </AppProviders>,
    );
    expect(
      screen.getByRole("link", { name: "View Desk Lamp" }),
    ).toHaveAttribute("href", "/products/lamp-7");
    expect(screen.getByText("$36.00")).toBeInTheDocument();
    expect(screen.getByText("Workspace")).toBeInTheDocument();
    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.queryByText(/sale|% off|rating/i)).not.toBeInTheDocument();
    const saveButton = screen.getByRole("button", {
      name: "Save Desk Lamp to wishlist",
    });
    fireEvent.click(saveButton);
    expect(saveButton).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem("verdant-market-wishlist-v1")).toBe(
      '["lamp-7"]',
    );
  });

  it("encodes category navigation and falls back when its image fails", () => {
    render(
      <MemoryRouter>
        <CategoryCard
          category={{ id: "c1", name: "Work & Study", imageUrl: "bad:image" }}
          count={0}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link")).toHaveAttribute(
      "href",
      "/categories/Work%20%26%20Study",
    );
    expect(screen.getByText("0 pieces")).toBeInTheDocument();
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img").getAttribute("src")).toContain(
      "/assets/image-unavailable.svg",
    );
  });
});
