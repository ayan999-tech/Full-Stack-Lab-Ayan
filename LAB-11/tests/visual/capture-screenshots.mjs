import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const legacyRoot = path.join(root, "docs/frontend/legacy-reference");
const outputRoot = path.join(root, "tests/visual/captures");
const vitePath = path.join(root, "node_modules/vite/bin/vite.js");
const bootstrapPath = path.join(
  root,
  "node_modules/bootstrap/dist/css/bootstrap.min.css",
);
const preview = spawn(
  process.execPath,
  [
    vitePath,
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    "4173",
    "--strictPort",
  ],
  { cwd: root, stdio: "ignore" },
);
const mime = { ".html": "text/html", ".css": "text/css" };
const legacyServer = createServer(async (request, response) => {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const name = pathname === "/" ? "index.html" : path.basename(pathname);
  if (
    !["index.html", "login.html", "signup.html", "styles.css"].includes(name)
  ) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(path.join(legacyRoot, name));
    response
      .writeHead(200, {
        "content-type": `${mime[path.extname(name)]}; charset=utf-8`,
      })
      .end(content);
  } catch {
    response.writeHead(404).end();
  }
});

await new Promise((resolve) => legacyServer.listen(4174, "127.0.0.1", resolve));
for (let attempt = 0; attempt < 50; attempt += 1) {
  try {
    const response = await fetch("http://127.0.0.1:4173/");
    if (response.ok) break;
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}
const browser = await chromium.launch({ headless: true });
async function capture(base, label, route, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  if (base.endsWith(":4174")) {
    await page.route(
      "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css",
      async (request) =>
        request.fulfill({
          status: 200,
          contentType: "text/css",
          body: await readFile(bootstrapPath, "utf8"),
        }),
    );
  }
  if (base.endsWith(":4173")) {
    await page.addInitScript(() => {
      for (const key of [
        "verdant-market-demo-data-v1",
        "verdant-market-demo-session-v1",
        "verdant-market-demo-verifiers-v1",
        "verdant-market-wishlist-v1",
      ])
        localStorage.removeItem(key);
      sessionStorage.clear();
    });
  }
  await page.goto(`${base}${route}`, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  await page.screenshot({
    path: path.join(
      outputRoot,
      `${label}-${viewport.width}x${viewport.height}.png`,
    ),
    fullPage: true,
  });
  const images = await page.locator("img").evaluateAll((nodes) =>
    nodes.map((image) => ({
      alt: image.alt,
      loaded: image.complete && image.naturalWidth > 0,
    })),
  );
  console.log(
    `${label} ${viewport.width}x${viewport.height}: ${images.filter((image) => image.loaded).length}/${images.length} images loaded`,
  );
  await page.close();
}

try {
  await mkdir(outputRoot, { recursive: true });
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    for (const [route, label] of [
      ["/index.html", "legacy-home"],
      ["/login.html", "legacy-login"],
      ["/signup.html", "legacy-signup"],
    ])
      await capture("http://127.0.0.1:4174", label, route, viewport);
    for (const [route, label] of [
      ["/", "react-home"],
      ["/login", "react-login"],
      ["/signup", "react-signup"],
    ])
      await capture("http://127.0.0.1:4173", label, route, viewport);
  }
} finally {
  await browser.close();
  legacyServer.close();
  preview.kill();
}
