// Souq worker: background jobs with BullMQ (videos 140-141).
import "dotenv/config";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { sendEmail } from "../src/server/emails/send";
import { expireFeatured } from "../src/server/jobs/expire-featured";
import type { EmailJob } from "../src/server/queues";
import { createPrisma } from "../src/server/prisma";

const connection = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});
const db = createPrisma();
const log = (...args: unknown[]) => console.log(new Date().toISOString(), "[worker]", ...args);

// Scheduled maintenance jobs.
const maintenance = new Queue("maintenance", { connection });

const maintenanceWorker = new Worker(
  "maintenance",
  async (job) => {
    if (job.name === "expire-featured") {
      const count = await expireFeatured(db);
      log(`expire-featured: expired ${count}`);
      return { expired: count };
    }
    throw new Error(`unknown job ${job.name}`);
  },
  { connection },
);
maintenanceWorker.on("failed", (job, err) => log(`job ${job?.name} failed: ${err.message}`));

// Emails: sent in the background, retried with exponential backoff if the mail server is down.
const emailWorker = new Worker<EmailJob>(
  "email",
  async (job) => {
    const attempt = job.attemptsMade + 1;
    log(`email ${job.id} (${job.data.template} to ${job.data.to}) attempt ${attempt}/${job.opts.attempts}`);
    const info = await sendEmail(job.data);
    log(`email ${job.id} sent: ${info.messageId}`);
  },
  { connection, concurrency: 5 },
);
emailWorker.on("failed", (job, err) => {
  if (!job) return;
  const left = (job.opts.attempts ?? 1) - job.attemptsMade;
  const delay = left > 0 ? ` - retrying in ${2 ** job.attemptsMade} s` : " - giving up";
  log(`email ${job.id} attempt ${job.attemptsMade} failed: ${err.message}${delay}`);
});

async function main() {
  // Every 10 minutes, featuring that has ended is cleared (the badge disappears).
  await maintenance.upsertJobScheduler(
    "expire-featured",
    { every: 10 * 60 * 1000 },
    { name: "expire-featured" },
  );
  log("started: email queue, maintenance (expire-featured every 10 minutes)");
}

async function shutdown() {
  log("shutting down");
  await Promise.all([maintenanceWorker.close(), emailWorker.close()]);
  await maintenance.close();
  await db.$disconnect();
  connection.disconnect();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
