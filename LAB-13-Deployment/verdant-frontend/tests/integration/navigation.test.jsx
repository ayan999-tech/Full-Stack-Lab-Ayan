import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Navbar } from "../../src/components/navigation/Navbar.jsx";
import { AppProviders } from "../../src/app/AppProviders.jsx";
import { services } from "../../src/services/serviceRegistry.js";
import {
  LoginPage,
  SignupPage,
} from "../../src/features/auth/pages/AuthPages.jsx";

function RouterHarness({ initial = "/" }) {
  return (
    <AppProviders>
      <MemoryRouter initialEntries={[initial]}>
        <Navbar />
        <Routes>
          <Route path="/" element={<p>Home destination</p>} />
          <Route path="/shop" element={<p>Shop destination</p>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Routes>
      </MemoryRouter>
    </AppProviders>
  );
}

describe("navigation and deferred authentication screens", () => {
  afterEach(() => vi.restoreAllMocks());
  it("opens/closes its mobile menu and submits search to the shop URL", () => {
    render(<RouterHarness />);
    const toggle = screen.getByRole("button", { name: "Open navigation menu" });
    fireEvent.click(toggle);
    expect(
      screen.getByRole("button", { name: "Close navigation menu" }),
    ).toHaveAttribute("aria-expanded", "true");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "desk lamp" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Search", hidden: true }),
    );
    expect(screen.getByText("Shop destination")).toBeInTheDocument();
  });
  it("rejects unknown credentials and keeps signup available", async () => {
    vi.spyOn(services.auth, "login").mockRejectedValue(
      new Error("Invalid email or password"),
    );
    render(<RouterHarness initial="/login" />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "student@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "example-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: /log in/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /invalid email or password/i,
    );
    fireEvent.click(screen.getByRole("link", { name: /create an account/i }));
    expect(
      screen.getByRole("heading", { name: "Start your better routine." }),
    ).toBeInTheDocument();
  });
  it("reports mismatched signup passwords and supports password visibility", () => {
    render(<RouterHarness initial="/signup" />);
    fireEvent.change(screen.getByLabelText("Full name"), {
      target: { value: "A Student" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "student@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByLabelText("Confirm password"), {
      target: { value: "xyz12345" },
    });
    fireEvent.click(
      screen.getByRole("checkbox", { name: /local academic application/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/must match/);
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(document.querySelector("#signup-password")).toHaveAttribute(
      "type",
      "text",
    );
  });
});
