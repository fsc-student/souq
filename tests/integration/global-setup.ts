// Runs once before the integration tests: brings the test database up to the latest migration.
// (Each test file then starts from empty tables, see setup.ts.)
import { execSync } from "node:child_process";
import { TEST_DATABASE_URL } from "../support/test-db";

export default function setup() {
  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
