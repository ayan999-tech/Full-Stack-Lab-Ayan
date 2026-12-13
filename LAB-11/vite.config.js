import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1" },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup/setup.js"],
    exclude: [...configDefaults.exclude, "tests/e2e/**"],
    coverage: { reporter: ["text", "html"], include: ["src/**/*.{js,jsx}"] },
  },
});
