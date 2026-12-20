import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "../../src/App.jsx";
import { clearAccessToken } from "../../src/services/authToken.js";

function renderRoute(path) {
  window.history.pushState({}, "", path);
  return render(<App />);
}

afterEach(() => {
  clearAccessToken();
  window.history.replaceState({}, "", "/");
});

describe("React Router public and protected route behavior", () => {
  it.each([
    ["/", /Objects with/],
    ["/about", /Objects with purpose/],
    ["/login", /Welcome back/],
    ["/signup", /Start your better routine/],
    ["/403", /isn.t available/i],
    ["/missing-route", /couldn.t find/i],
  ])("renders public route %s", async (path, heading) => {
    renderRoute(path);
    expect(
      await screen.findByRole("heading", { name: heading }),
    ).toBeInTheDocument();
  });

  it.each([
    "/cart",
    "/checkout",
    "/orders/12/confirmation",
    "/account",
    "/account/profile",
    "/account/orders",
    "/account/orders/12",
    "/account/security",
    "/admin",
    "/admin/products",
    "/admin/products/new",
    "/admin/products/12/edit",
    "/admin/categories",
    "/admin/orders",
    "/admin/orders/12",
    "/admin/users",
  ])("redirects unauthenticated navigation from %s to login", async (path) => {
    renderRoute(path);
    expect(
      await screen.findByRole("heading", { name: /Welcome back/ }),
    ).toBeInTheDocument();
  });
});
