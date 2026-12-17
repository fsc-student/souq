import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Creates a Prisma client with the pg driver adapter (Prisma 7).
// Used by the Next.js app (through db.ts), the seed, the worker and the realtime service.
// It does not connect until the first query, so `next build` works without a database.
export function createPrisma(url = process.env.DATABASE_URL) {
  const adapter = new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

export type Db = ReturnType<typeof createPrisma>;
