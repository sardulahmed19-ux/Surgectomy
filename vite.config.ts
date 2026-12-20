import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const modulePath = id.replaceAll("\\", "/");
          if (modulePath.includes("/@astryxdesign/core/dist/Button/")) return "astryx-button";
          if (modulePath.includes("/@astryxdesign/core/dist/EmptyState/")) return "astryx-empty-state";
          if (modulePath.includes("/@astryxdesign/core/dist/TextInput/")) return "astryx-text-input";
          if (modulePath.includes("/@astryxdesign/theme-neutral/")) return "astryx-neutral-theme";
        }
      }
    }
  },
  server: {
    host: "0.0.0.0",
    port: 4173,
    strictPort: true
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"]
  }
});
