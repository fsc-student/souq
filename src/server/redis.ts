// A shared Redis client for small tasks (throttle keys, caches).
import { Redis } from "ioredis";

const globalForRedis = globalThis as unknown as { souqRedis?: Redis };

export function getRedis() {
  if (!globalForRedis.souqRedis) {
    globalForRedis.souqRedis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
      maxRetriesPerRequest: 2,
    });
    globalForRedis.souqRedis.on("error", (e) => console.error("[redis]", e.message));
  }
  return globalForRedis.souqRedis;
}
