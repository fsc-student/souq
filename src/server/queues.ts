// BullMQ queues used by the app and the worker (videos 140-141).
import { Queue } from "bullmq";
import { Redis } from "ioredis";

export type EmailJob = {
  to: string;
  template: "message" | "payment" | "listing-hidden";
  data: Record<string, string>;
};

const globalForQueues = globalThis as unknown as { souqEmailQueue?: Queue<EmailJob> };

export function emailQueue() {
  if (!globalForQueues.souqEmailQueue) {
    const connection = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
      maxRetriesPerRequest: null,
    });
    globalForQueues.souqEmailQueue = new Queue<EmailJob>("email", {
      connection,
      defaultJobOptions: {
        attempts: 6,
        backoff: { type: "exponential", delay: 2000 }, // 2s, 4s, 8s, 16s, 32s
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    });
  }
  return globalForQueues.souqEmailQueue;
}

export function redisConnection() {
  return new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: null });
}
