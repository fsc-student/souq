// Runs before each test file: empty every table, and replace the parts that talk to
// Redis, Socket.IO and email with spies (these tests are about our rules and the database).
import { afterAll, beforeEach, vi } from "vitest";
import { db } from "@/server/db";

vi.mock("@/server/realtime-events", () => ({
  emitTo: vi.fn(),
  rooms: { user: (id: string) => `user:${id}`, conversation: (id: string) => `conversation:${id}` },
}));
vi.mock("@/server/notifications", () => ({ notify: vi.fn(), unreadNotifications: vi.fn(async () => 0) }));

beforeEach(async () => {
  const tables = await db.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} CASCADE`);
});

afterAll(async () => {
  await db.$disconnect();
});
