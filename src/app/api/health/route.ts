import { connection } from "next/server";
import { db } from "@/server/db";
import { getRedis } from "@/server/redis";

// Health check for deploy.sh, Docker and the uptime monitor: is the app up, and can it reach its data?
export async function GET() {
  await connection();
  const started = performance.now();
  const checks = await Promise.allSettled([db.$queryRaw`SELECT 1`, getRedis().ping()]);
  const [database, redis] = checks.map((c) => (c.status === "fulfilled" ? "ok" : "down"));
  const ok = database === "ok" && redis === "ok";
  return Response.json(
    { status: ok ? "ok" : "degraded", database, redis, ms: Math.round(performance.now() - started) },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
