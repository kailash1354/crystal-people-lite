import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Unit tests only need the "@" alias — not the app's full Vite plugin stack.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
});
