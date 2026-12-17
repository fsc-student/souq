import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The separate test database (the db-test service in compose.yaml). Never the development one.
// The same default is in tests/support/test-db.ts, used by the global setup.
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://souq:change-me@localhost:5433/souq_test";

const src = fileURLToPath(new URL("./src", import.meta.url));
const serverOnly = fileURLToPath(new URL("./tests/support/empty.ts", import.meta.url));

export default defineConfig({
  resolve: {
    alias: { "@": src, "server-only": serverOnly },
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: "unit", include: ["tests/unit/**/*.test.ts"], environment: "node" },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          environment: "node",
          env: {
            DATABASE_URL: TEST_DATABASE_URL,
            BETTER_AUTH_SECRET: "test-secret-only-for-the-test-database",
            STRIPE_WEBHOOK_SECRET: "whsec_test_placeholder",
            STRIPE_SECRET_KEY: "sk_test_placeholder",
          },
          globalSetup: ["tests/integration/global-setup.ts"],
          setupFiles: ["tests/integration/setup.ts"],
          fileParallelism: false, // one database, so test files run one after another
        },
      },
    ],
  },
});
