// One function to notify a user: save the notification, push it live, and queue an email if needed.
import type { Prisma } from "@/generated/prisma/client";
import { db } from "./db";
import { emailQueue, type EmailJob } from "./queues";
import { emitTo, rooms } from "./realtime-events";
import { getRedis } from "./redis";

export type NotificationType = "message" | "payment" | "listing-hidden" | "featured-ending";

export type NotificationData = { title: string; body?: string; href?: string } & Record<
  string,
  string | undefined
>;

type NotifyOptions = {
  /** Send an email too (through the queue, never inside the request). */
  email?: { template: EmailJob["template"]; data: Record<string, string> };
  /** At most one email per key in this many seconds (for example one per conversation per 15 minutes). */
  throttle?: { key: string; seconds: number };
};

export async function unreadNotifications(userId: string) {
  return db.notification.count({ where: { userId, readAt: null } });
}

export async function notify(
  userId: string,
  type: NotificationType,
  data: NotificationData,
  options: NotifyOptions = {},
) {
  // 1. Save it: the notifications page reads from the database.
  const notification = await db.notification.create({
    data: { userId, type, data: data as Prisma.InputJsonObject },
    select: { id: true, type: true, data: true, createdAt: true, readAt: true },
  });

  // 2. Push it to the user's room, in case the site is open right now.
  emitTo(rooms.user(userId), "notification", {
    notification: { ...notification, createdAt: notification.createdAt.toISOString() },
    unread: await unreadNotifications(userId),
  });

  // 3. Email: only when asked, only within the limit, and always through the queue.
  if (options.email) {
    let allowed = true;
    if (options.throttle) {
      // SET NX EX: succeeds only if the key does not exist yet, then expires by itself.
      const res = await getRedis().set(
        `email-throttle:${options.throttle.key}`,
        "1",
        "EX",
        options.throttle.seconds,
        "NX",
      );
      allowed = res === "OK";
    }
    if (allowed) {
      const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } });
      if (user) {
        await emailQueue().add(options.email.template, { to: user.email, ...options.email });
      }
    }
  }
  return notification;
}
