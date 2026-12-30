import { defineConfig } from "vitest/config";

// O `next start` não lê o `.env.development`. Variáveis já definidas no
// ambiente têm prioridade sobre as do arquivo.
process.loadEnvFile(new URL(".env.development", import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    globalSetup: "./tests/global-setup.mjs",
  },
});
