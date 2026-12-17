// The separate test database (the db-test service in compose.yaml). Never the development one.
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://souq:change-me@localhost:5433/souq_test";
