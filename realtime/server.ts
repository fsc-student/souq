// Souq realtime service: a small Socket.IO server, separate from Next.js,
// because WebSocket connections stay open while Next.js handles short requests.
import "dotenv/config";
import { createServer } from "node:http";
import { createAdapter } from "@socket.io/redis-adapter";
import { Redis } from "ioredis";
import { Server } from "socket.io";
import { createPrisma } from "../src/server/prisma";
import { userFromCookieHeader } from "../src/server/session-cookie";

const PORT = Number(process.env.REALTIME_PORT ?? 4000);
const APP_URL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const SECRET = process.env.BETTER_AUTH_SECRET;
if (!SECRET) throw new Error("BETTER_AUTH_SECRET is not set");

const db = createPrisma();
const pub = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379");
const sub = pub.duplicate();

const log = (...args: unknown[]) => console.log(new Date().toISOString(), "[realtime]", ...args);

const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true }));
  }
  res.writeHead(404).end();
});

const io = new Server(httpServer, {
  cors: { origin: APP_URL, credentials: true },
  // Many instances can run behind a load balancer: Redis carries events between them.
  adapter: createAdapter(pub, sub),
});

async function unreadCounts(userId: string) {
  const rows = await db.message.groupBy({
    by: ["conversationId"],
    where: {
      readAt: null,
      senderId: { not: userId },
      conversation: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    },
    _count: { _all: true },
  });
  const byConversation = Object.fromEntries(rows.map((r) => [r.conversationId, r._count._all]));
  const total = rows.reduce((sum, r) => sum + r._count._all, 0);
  return { total, byConversation };
}

// No session, no connection. The cookie is checked against the database, never trusted as is.
io.use(async (socket, next) => {
  try {
    const user = await userFromCookieHeader(db, socket.handshake.headers.cookie, SECRET);
    if (!user) {
      log(`refused connection from ${socket.handshake.address}: no valid session`);
      return next(new Error("unauthorized"));
    }
    socket.data.user = user;
    next();
  } catch (e) {
    next(e as Error);
  }
});

io.on("connection", async (socket) => {
  const user = socket.data.user as { id: string; name: string };
  log(`connected user=${user.id} socket=${socket.id}`);
  socket.join(`user:${user.id}`); // every user has a private room

  // Joining a conversation room: only its buyer or seller, checked in the database.
  socket.on("join", async (conversationId: unknown, ack?: (res: { ok: boolean }) => void) => {
    if (typeof conversationId !== "string") return ack?.({ ok: false });
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
      select: { buyerId: true, sellerId: true },
    });
    if (!conversation || (conversation.buyerId !== user.id && conversation.sellerId !== user.id)) {
      log(`forbidden: user=${user.id} tried to join conversation=${conversationId}`);
      return ack?.({ ok: false });
    }
    socket.join(`conversation:${conversationId}`);
    log(`user=${user.id} joined conversation=${conversationId}`);
    ack?.({ ok: true });
  });

  socket.on("leave", (conversationId: unknown) => {
    if (typeof conversationId === "string") socket.leave(`conversation:${conversationId}`);
  });

  socket.on("disconnect", (reason) => log(`disconnected user=${user.id} reason=${reason}`));

  // Last: the first await. Every handler above is registered before it, so an early
  // "join" from the browser is never lost while this query runs.
  socket.emit("unread", await unreadCounts(user.id));
});

httpServer.listen(PORT, () => log(`listening on :${PORT}, accepting origin ${APP_URL}`));

async function shutdown() {
  log("shutting down");
  io.close();
  await db.$disconnect();
  pub.disconnect();
  sub.disconnect();
  process.exit(0);
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
