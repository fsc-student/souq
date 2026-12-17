// Adds one job to the queue now, for example to test a scheduled job without waiting:
//   npm run job -- expire-featured
import "dotenv/config";
import { Queue } from "bullmq";
import { Redis } from "ioredis";

async function main() {
  const name = process.argv[2] ?? "expire-featured";
  const connection = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
    maxRetriesPerRequest: null,
  });
  const queue = new Queue("maintenance", { connection });
  const job = await queue.add(name, {});
  // The worker runs it; we wait for the result (up to 30 seconds).
  for (let i = 0; i < 60; i++) {
    const state = await job.getState();
    if (state === "completed" || state === "failed") {
      const done = await queue.getJob(job.id!);
      console.log(`${name} ${state}:`, JSON.stringify(done?.returnvalue ?? done?.failedReason));
      break;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  await queue.close();
  connection.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
