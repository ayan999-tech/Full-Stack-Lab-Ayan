import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "../../src/App.jsx";
import { demoRepository } from "../../src/data/localRepository.js";
import { DEMO_SESSION_KEY, removeKey } from "../../src/data/storage.js";

function renderRoute(path, userId) {
  window.history.pushState({}, "", path);
  if (userId) sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(userId));
  return render(<App />);
}

afterEach(() => {
  demoRepository.reset();
  removeKey(DEMO_SESSION_KEY);
  sessionStorage.clear();
  window.history.replaceState({}, "", "/");
});

describe("React Router screen composition", () => {
  it.each([
    ["/", /Objects with/],
    ["/shop", /Shop the collection/],
    ["/categories", /Find your next favorite/],
    ["/categories/Workspace", /Workspace/],
    ["/new-arrivals", /Recently added/],
    ["/products/arc-desk-lamp", /Arc Desk Lamp/],
    ["/about", /Objects with purpose/],
    ["/login", /Welcome back/],
    ["/signup", /Start your better routine/],
    ["/wishlist", /Your wishlist/],
    ["/403", /isn.t available/i],
    ["/missing-route", /couldn.t find/i],
  ])("renders public route %s", async (path, heading) => {
    renderRoute(path);
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });

  it.each([
    ["/cart", /Your bag is taking a breather/],
    ["/checkout", /Your bag is empty/],
    ["/orders/not-real/confirmation", /Demo order not found/],
    ["/account", /Welcome, Verdant/],
    ["/account/profile", /Your details/],
    ["/account/orders", /Demo order history/],
    ["/account/orders/not-real", /Demo order unavailable/],
    ["/account/security", /Demo password/],
  ])("renders protected customer route %s", async (path, heading) => {
    renderRoute(path, "demo-customer");
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });

  it.each([
    ["/admin", /Seller Studio/],
    ["/admin/products", /^Products$/],
    ["/admin/products/new", /Add demo product/],
    ["/admin/products/arc-desk-lamp/edit", /Edit demo product/],
    ["/admin/categories", /^Categories$/],
    ["/admin/orders", /Demo orders/],
    ["/admin/orders/not-real", /Demo order not found/],
    ["/admin/users", /^Users$/],
  ])("renders administrator route %s", async (path, heading) => {
    renderRoute(path, "demo-admin");
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });
});
