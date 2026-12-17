import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // `prisma generate` does not need a database, so an empty value is allowed here
    // (CI and Docker builds). Migrations fail clearly if DATABASE_URL is missing.
    url: process.env.DATABASE_URL ?? "",
  },
});
