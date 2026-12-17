"use server";

import { revalidatePath } from "next/cache";
import { db } from "../db";
import { emitTo, rooms } from "../realtime-events";
import { requireUser } from "../session";

export async function markAllNotificationsRead() {
  const user = await requireUser("/notifications");
  await db.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  emitTo(rooms.user(user.id), "notification", { unread: 0 });
  revalidatePath("/notifications");
}
