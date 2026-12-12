import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@contract": fileURLToPath(new URL("./contract", import.meta.url)),
    } },
  test: { environment: "node", include: ["src/**/*.test.ts", "contract/**/*.test.ts", "demo/**/*.test.ts"] },
});
