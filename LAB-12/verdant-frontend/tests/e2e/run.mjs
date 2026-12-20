import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const vite = path.join(root, "node_modules/vite/bin/vite.js");
const playwright = path.join(root, "node_modules/playwright/cli.js");
const preview = spawn(
  process.execPath,
  [vite, "preview", "--host", "127.0.0.1", "--port", "4173", "--strictPort"],
  { cwd: root, stdio: "ignore" },
);

async function waitForPreview() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (preview.exitCode !== null)
      throw new Error("Vite preview exited before becoming ready.");
    try {
      const response = await fetch("http://127.0.0.1:4173/");
      if (response.ok) return;
    } catch {
      await delay(200);
    }
  }
  throw new Error("Vite preview did not become ready within 12 seconds.");
}

try {
  await waitForPreview();
  const result = await new Promise((resolve, reject) => {
    const runner = spawn(
      process.execPath,
      [playwright, "test", "--workers=1"],
      {
        cwd: root,
        stdio: "inherit",
      },
    );
    runner.once("error", reject);
    runner.once("exit", (code, signal) => resolve({ code, signal }));
  });
  if (result.code !== 0) process.exitCode = result.code || 1;
} finally {
  preview.kill();
}
