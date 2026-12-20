import { describe, expect, it } from "vitest";
import {
  filterAndSortProducts,
  normalizeProduct,
  unwrapCollection,
} from "../../src/features/products/productModel.js";

const products = [
  normalizeProduct({
    id: "b",
    name: "Desk Lamp",
    category: "Workspace",
    price: 24,
    stock: 3,
    isFeatured: true,
    description: "Warm light",
  }),
  normalizeProduct({
    id: "a",
    name: "Travel Mug",
    category: "Travel",
    price: 12,
    stock: 0,
    description: "Steel cup",
  }),
  normalizeProduct({
    id: "c",
    name: "Arc Lamp",
    category: "Workspace",
    price: 40,
    stock: 2,
    description: "Reading light",
  }),
];

describe("product response and catalog logic", () => {
  it("accepts array and named collection response shapes", () => {
    expect(unwrapCollection([{ id: 1 }])).toHaveLength(1);
    expect(
      unwrapCollection({ products: [{ id: 1 }] }, ["products"]),
    ).toHaveLength(1);
    expect(() => unwrapCollection({ products: {} })).toThrow(
      /collection shape/,
    );
  });
  it("filters by text, category, price, stock and featured status together", () => {
    expect(
      filterAndSortProducts(products, {
        q: "lamp",
        category: "workspace",
        minPrice: "20",
        maxPrice: "30",
        inStock: true,
        featured: true,
      }).map((item) => item.id),
    ).toEqual(["b"]);
  });
  it("sorts by name and price in either direction", () => {
    expect(
      filterAndSortProducts(products, { sort: "name" }).map(
        (item) => item.name,
      ),
    ).toEqual(["Arc Lamp", "Desk Lamp", "Travel Mug"]);
    expect(
      filterAndSortProducts(products, { sort: "price-asc" }).map(
        (item) => item.price,
      ),
    ).toEqual([12, 24, 40]);
    expect(
      filterAndSortProducts(products, { sort: "price-desc" }).map(
        (item) => item.price,
      ),
    ).toEqual([40, 24, 12]);
  });
  it("does not turn a missing price into a fabricated zero", () => {
    expect(
      Number.isNaN(normalizeProduct({ id: 2, name: "Unknown price" }).price),
    ).toBe(true);
  });
  it("rejects unsafe image schemes and normalizes invalid stock safely", () => {
    const product = normalizeProduct({
      id: "safe-1",
      name: "Safe image",
      imageUrl: "javascript:alert(1)",
      stock: "unknown",
    });
    expect(product.imageUrl).toBe("");
    expect(product.stock).toBe(0);
  });
});
