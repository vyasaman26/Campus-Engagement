import { defineConfig } from "vitest/config";
import dotenv from "dotenv";
dotenv.config();

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    testTimeout: 30000,
    env: {
      JWT_SECRET: process.env.JWT_SECRET || "test-jwt-secret-for-vitest",
    },
  },
});
