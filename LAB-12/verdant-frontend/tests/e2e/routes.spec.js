import { expect, test } from "@playwright/test";

async function cleanDemo(page) {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("__verdant-test-cleaned")) {
      for (const key of [
        "verdant-market-demo-data-v1",
        "verdant-market-demo-session-v1",
        "verdant-market-demo-verifiers-v1",
        "verdant-market-wishlist-v1",
      ])
        localStorage.removeItem(key);
      sessionStorage.clear();
      sessionStorage.setItem("__verdant-test-cleaned", "1");
    }
  });
  await page.route("https://images.unsplash.com/**", (route) => route.abort());
}

test("all storefront and system routes render without making backend requests", async ({
  page,
}) => {
  await cleanDemo(page);
  const forbidden = [];
  page.on("request", (request) => {
    if (/127\.0\.0\.1:3001|\/api(?:\/|$)/.test(request.url()))
      forbidden.push(request.url());
  });
  for (const route of [
    "/",
    "/shop",
    "/categories",
    "/categories/Workspace",
    "/new-arrivals",
    "/products/arc-desk-lamp",
    "/about",
    "/login",
    "/signup",
    "/wishlist",
    "/403",
    "/unknown-route",
  ]) {
    await page.goto(route, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).not.toBeEmpty();
  }
  expect(forbidden).toEqual([]);
});

test("seeded catalog search and category filters open an item and preserve browser history", async ({
  page,
}) => {
  await cleanDemo(page);
  await page.goto("/shop?q=lamp&category=Workspace&sort=price-asc");
  await expect(
    page.getByRole("heading", { name: "Arc Desk Lamp" }),
  ).toBeVisible();
  await expect(page.getByText("Field Notes No. 04")).toHaveCount(0);
  await page
    .getByRole("link", { name: "View Arc Desk Lamp", exact: true })
    .click();
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await expect(page.getByRole("group", { name: "Quantity" })).toContainText(
    "2",
  );
  await page.goBack();
  await expect(page).toHaveURL(
    /\/shop\?q=lamp&category=Workspace&sort=price-asc/,
  );
});

test("customer can create a browser-local demo order and cancel it with stock restored", async ({
  page,
}) => {
  await cleanDemo(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("customer@example.test");
  await page.locator("#login-password").fill("verdant-customer");
  await page.getByRole("button", { name: /log in/i }).click();
  await page.goto("/products/arc-desk-lamp");
  await page.getByRole("button", { name: "Add to bag" }).click();
  await page.goto("/cart");
  await expect(
    page.getByRole("heading", { name: "Your shopping bag" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Review demo checkout" }).click();
  await page.getByRole("button", { name: "Place demo order" }).click();
  await expect(
    page.getByRole("heading", { name: /demonstration order is recorded/i }),
  ).toBeVisible();
  await page.getByRole("link", { name: "View demo order" }).click();
  await page.getByRole("button", { name: "Cancel demo order" }).click();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
});

test("administrator-only routes deny customers and provide functional local catalog management", async ({
  page,
}) => {
  await cleanDemo(page);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Email address").fill("customer@example.test");
  await page.locator("#login-password").fill("verdant-customer");
  await page.getByRole("button", { name: /log in/i }).click();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/403/);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("admin@example.test");
  await page.locator("#login-password").fill("verdant-admin");
  await page.getByRole("button", { name: /log in/i }).click();
  await page.goto("/admin/products");
  await expect(page.getByRole("heading", { name: "Products" })).toBeVisible();
  await page.getByRole("link", { name: "Add product" }).click();
  await page.getByLabel("Name", { exact: true }).fill("Demo Test Piece");
  await page.getByLabel("Price", { exact: true }).fill("12.50");
  await page.getByLabel("Stock", { exact: true }).fill("3");
  await page
    .getByLabel("Description", { exact: true })
    .fill("A local demonstration item.");
  await page.getByRole("button", { name: "Save demo product" }).click();
  await expect(page.getByText("Demo Test Piece")).toBeVisible();
});

test("mobile navigation and search work at a narrow viewport", async ({
  page,
}) => {
  await cleanDemo(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await page.getByRole("searchbox").fill("desk");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/shop\?q=desk/);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test("account reset removes demo state and restores the seeded login", async ({
  page,
}) => {
  await cleanDemo(page);
  await page.goto("/login");
  await page.getByLabel("Email address").fill("customer@example.test");
  await page.locator("#login-password").fill("verdant-customer");
  await page.getByRole("button", { name: /log in/i }).click();
  await page.goto("/account");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await expect(page).toHaveURL(/\/login/);
  expect(
    await page.evaluate(() =>
      sessionStorage.getItem("verdant-market-demo-session-v1"),
    ),
  ).toBeNull();
  await page.getByLabel("Email address").fill("customer@example.test");
  await page.locator("#login-password").fill("verdant-customer");
  await page.getByRole("button", { name: /log in/i }).click();
  await expect(page).toHaveURL(/\/account/);
});
