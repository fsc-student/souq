"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as admin from "../admin";
import { db } from "../db";
import { requireUser } from "../session";

type Result = { ok?: true; error?: string };

const reasonSchema = z.string().trim().min(3, "اكتبوا السبب (3 أحرف على الأقل)").max(300);

async function run(fn: () => Promise<unknown>): Promise<Result> {
  try {
    await fn();
  } catch (e) {
    if (e instanceof admin.AdminOnlyError) return { error: e.message };
    if (e instanceof z.ZodError) return { error: e.issues[0]?.message };
    console.error("[admin] action failed", e);
    return { error: e instanceof Error ? e.message : "صار خطأ" };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// Every admin action checks the role itself: the layout check alone is not enough,
// because a Server Action can be called directly.
export async function hideListingAction(listingId: string, reason: string) {
  return run(async () => {
    const me = await admin.requireAdmin();
    await admin.hideListing(me.id, listingId, reasonSchema.parse(reason));
  });
}

export async function restoreListingAction(listingId: string) {
  return run(async () => admin.restoreListing((await admin.requireAdmin()).id, listingId));
}

export async function banUserAction(userId: string, reason: string) {
  return run(async () => {
    const me = await admin.requireAdmin();
    await admin.banUser(me.id, userId, reasonSchema.parse(reason));
  });
}

export async function unbanUserAction(userId: string) {
  return run(async () => admin.unbanUser((await admin.requireAdmin()).id, userId));
}

export async function resolveReportAction(reportId: string) {
  return run(async () => admin.resolveReport((await admin.requireAdmin()).id, reportId));
}

/** Any signed-in user can report a listing. */
export async function reportListingAction(listingId: string, reason: string): Promise<Result> {
  const user = await requireUser(`/listings/${listingId}`);
  const parsed = reasonSchema.safeParse(reason);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const exists = await db.listing.findUnique({ where: { id: listingId }, select: { id: true } });
  if (!exists) return { error: "الإعلان مش موجود" };
  await db.report.create({ data: { listingId, reporterId: user.id, reason: parsed.data } });
  return { ok: true };
}
