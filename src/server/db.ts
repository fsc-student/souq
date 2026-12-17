import "server-only";
import { createPrisma, type Db } from "./prisma";

// One Prisma client per process, reused across hot reloads in development.
const globalForDb = globalThis as unknown as { souqDb?: Db };

export const db = globalForDb.souqDb ?? createPrisma();

if (process.env.NODE_ENV !== "production") globalForDb.souqDb = db;
