import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, beforeEach } from "vitest";
import { WishlistProvider } from "../../src/context/WishlistContext.jsx";
import { useWishlist } from "../../src/context/useWishlist.js";

function WishlistControls() {
  const wishlist = useWishlist();
  return (
    <div>
      <output>{wishlist.count}</output>
      <button onClick={() => wishlist.add("lamp")}>Add</button>
      <button onClick={() => wishlist.toggle("lamp")}>Toggle</button>
      <button onClick={() => wishlist.remove("lamp")}>Remove</button>
      <button onClick={wishlist.clear}>Clear</button>
      <span>{wishlist.isSaved("lamp") ? "saved" : "not saved"}</span>
    </div>
  );
}

describe("device-local wishlist", () => {
  beforeEach(() => window.localStorage.clear());

  it("adds uniquely, toggles, removes, and persists identifiers only", async () => {
    render(
      <WishlistProvider>
        <WishlistControls />
      </WishlistProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("1", { selector: "output" })).toBeInTheDocument();
    expect(screen.getByText("saved")).toBeInTheDocument();
    await waitFor(() =>
      expect(window.localStorage.getItem("verdant-market-wishlist-v1")).toBe(
        '["lamp"]',
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(screen.getByText("not saved")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByText("0", { selector: "output" })).toBeInTheDocument();
  });

  it("recovers from malformed storage and removes duplicate IDs", () => {
    window.localStorage.setItem("verdant-market-wishlist-v1", "not-json");
    const { unmount } = render(
      <WishlistProvider>
        <WishlistControls />
      </WishlistProvider>,
    );
    expect(screen.getByText("0", { selector: "output" })).toBeInTheDocument();
    unmount();

    window.localStorage.setItem(
      "verdant-market-wishlist-v1",
      '["lamp", "lamp", 3, null]',
    );
    render(
      <WishlistProvider>
        <WishlistControls />
      </WishlistProvider>,
    );
    expect(screen.getByText("2", { selector: "output" })).toBeInTheDocument();
  });
});
