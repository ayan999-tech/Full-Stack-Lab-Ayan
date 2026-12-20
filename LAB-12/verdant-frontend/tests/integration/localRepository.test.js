import { afterEach, describe, expect, it } from "vitest";
import {
  demoRepository,
  DemoDomainError,
  isValidDemoSnapshot,
} from "../../src/data/localRepository.js";
import { createDemoSeed } from "../../src/data/seed/demoSeed.js";

afterEach(() => demoRepository.reset());

describe("standalone demonstration repository", () => {
  it("seeds the original catalog and persists versioned local data", () => {
    const products = demoRepository.getProducts();
    expect(products).toHaveLength(8);
    expect(demoRepository.getCategories().map((item) => item.name)).toEqual([
      "Workspace",
      "Travel",
      "Home",
      "Audio",
      "Apparel",
      "Wellness",
    ]);
    demoRepository.addCartItem("demo-customer", "arc-desk-lamp", 1);
    expect(
      JSON.parse(localStorage.getItem("verdant-market-demo-data-v1")).version,
    ).toBe(1);
  });

  it("rejects malformed persisted snapshots before rendering", () => {
    const seed = createDemoSeed();
    expect(isValidDemoSnapshot(seed)).toBe(true);
    expect(
      isValidDemoSnapshot({
        ...seed,
        products: [{ id: "x", price: "invalid" }],
      }),
    ).toBe(false);
    expect(isValidDemoSnapshot({ ...seed, carts: [] })).toBe(false);
    expect(
      isValidDemoSnapshot({
        ...seed,
        users: [{ ...seed.users[0], role: "superuser" }],
      }),
    ).toBe(false);
  });

  it("enforces bag quantities, performs atomic checkout, and restores stock once on cancellation", () => {
    const before = demoRepository.getProduct("arc-desk-lamp");
    demoRepository.addCartItem("demo-customer", before.id, 2);
    demoRepository.updateProduct(before.id, { ...before, stock: 1 });
    expect(() => demoRepository.checkout("demo-customer")).toThrowError(
      DemoDomainError,
    );
    expect(demoRepository.getCart("demo-customer")).toEqual([
      { productId: before.id, quantity: 2 },
    ]);
    expect(demoRepository.getOrders()).toHaveLength(0);
    demoRepository.updateProduct(before.id, { ...before, stock: 4 });
    const order = demoRepository.checkout("demo-customer");
    expect(order.totalCents).toBe(10800);
    expect(demoRepository.getProduct(before.id).stock).toBe(2);
    demoRepository.cancelOrder(order.id, "demo-customer");
    expect(demoRepository.getProduct(before.id).stock).toBe(4);
    expect(() =>
      demoRepository.cancelOrder(order.id, "demo-customer"),
    ).toThrowError(/can no longer be cancelled/i);
    expect(demoRepository.getProduct(before.id).stock).toBe(4);
  });

  it("protects category references and keeps category names in sync on rename", () => {
    expect(() => demoRepository.deleteCategory("workspace")).toThrowError(
      /products/i,
    );
    demoRepository.renameCategory("workspace", "Studio");
    expect(demoRepository.getProduct("arc-desk-lamp").category).toBe("Studio");
    const created = demoRepository.createCategory("Seasonal");
    expect(demoRepository.getCategory(created.id).name).toBe("Seasonal");
    demoRepository.deleteCategory(created.id);
    expect(demoRepository.getCategory(created.id)).toBeNull();
  });

  it("prevents cross-account order access and profile email collisions", () => {
    const lamp = demoRepository.getProduct("arc-desk-lamp");
    demoRepository.addCartItem("demo-customer", lamp.id);
    const order = demoRepository.checkout("demo-customer");
    expect(() =>
      demoRepository.cancelOrder(order.id, "demo-admin"),
    ).toThrowError(/does not belong/i);
    expect(() =>
      demoRepository.updateUser("demo-customer", {
        email: "admin@example.test",
      }),
    ).toThrowError(/already used/i);
  });

  it("creates, updates, and removes valid catalog items while preserving references", () => {
    const product = demoRepository.createProduct({
      name: "Test Sample",
      categoryId: "home",
      price: 12.5,
      stock: 3,
      description: "A test item.",
      imageUrl: "https://images.example.test/sample.jpg",
      isFeatured: false,
    });
    expect(product.category).toBe("Home");
    expect(() =>
      demoRepository.updateProduct(product.id, {
        ...product,
        name: "Morning Mug",
      }),
    ).toThrowError(/already exists/i);
    expect(() =>
      demoRepository.updateProduct(product.id, { ...product, price: -1 }),
    ).toThrowError(/positive price/i);
    expect(() =>
      demoRepository.updateProduct(product.id, { ...product, stock: 1.5 }),
    ).toThrowError(/whole number/i);
    expect(() =>
      demoRepository.updateProduct(product.id, {
        ...product,
        imageUrl: "javascript:alert(1)",
      }),
    ).toThrowError(/HTTP or HTTPS/i);
    demoRepository.updateProduct(product.id, {
      ...product,
      name: "Updated Sample",
      price: 14,
      stock: 2,
    });
    expect(demoRepository.getProduct(product.id)).toMatchObject({
      name: "Updated Sample",
      price: 14,
      stock: 2,
    });
    demoRepository.deleteProduct(product.id);
    expect(demoRepository.getProduct(product.id)).toBeNull();
  });

  it("rejects product deletion while a pending order refers to it and validates admin transitions", () => {
    demoRepository.addCartItem("demo-customer", "arc-desk-lamp", 1);
    const order = demoRepository.checkout("demo-customer");
    expect(() => demoRepository.deleteProduct("arc-desk-lamp")).toThrowError(
      /active cancellable order/i,
    );
    expect(demoRepository.updateOrderStatus(order.id, "Confirmed").status).toBe(
      "Confirmed",
    );
    expect(
      demoRepository.updateOrderStatus(order.id, "Processing").status,
    ).toBe("Processing");
    expect(() =>
      demoRepository.updateOrderStatus(order.id, "Cancelled"),
    ).toThrowError(/cannot move from Processing to Cancelled/i);
    expect(demoRepository.getProduct("arc-desk-lamp").stock).toBe(6);
  });

  it("rejects invalid quantities and missing catalog references", () => {
    expect(() =>
      demoRepository.addCartItem("demo-customer", "missing", 1),
    ).toThrowError(/no longer available/i);
    expect(() =>
      demoRepository.addCartItem("demo-customer", "arc-desk-lamp", 0),
    ).toThrowError(/whole-number/i);
    expect(() => demoRepository.createCategory(" ")).toThrowError(
      /category name/i,
    );
  });
});
