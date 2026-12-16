// The wrapper already includes TanStack Start, React, Tailwind, tsconfig paths and the @ alias.
// Add plugins under vite.plugins only: a top-level plugins array duplicates them.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { componentTagger } from "lovable-tagger";
import { mockupPreviewPlugin } from "./mockupPreviewPlugin";

export default defineConfig({
  nitro: { preset: "vercel" },
  vite: {
    plugins: [
      mockupPreviewPlugin({ designSystemPolling: true }),
      { ...componentTagger(), apply: (_config, { mode }) => mode === "development" },
    ],
  },
});
