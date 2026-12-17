// Sends events to connected browsers from anywhere on the server (the app, the worker).
// It publishes through Redis; the realtime service (Socket.IO with the Redis adapter) delivers them.
import { Emitter } from "@socket.io/redis-emitter";
import { Redis } from "ioredis";

const globalForEmitter = globalThis as unknown as { souqEmitter?: Emitter };

function emitter() {
  if (!globalForEmitter.souqEmitter) {
    const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: 2 });
    redis.on("error", (e) => console.error("[realtime-events] redis error", e.message));
    globalForEmitter.souqEmitter = new Emitter(redis);
  }
  return globalForEmitter.souqEmitter;
}

export const rooms = {
  user: (id: string) => `user:${id}`,
  conversation: (id: string) => `conversation:${id}`,
};

export function emitTo(room: string, event: string, payload: unknown) {
  try {
    emitter().to(room).emit(event, payload);
  } catch (e) {
    // Realtime is a bonus: the data is already saved, the page shows it on the next load.
    console.error("[realtime-events] emit failed", e);
  }
}
