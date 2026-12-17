import "server-only";
import { notFound } from "next/navigation";
import { auth } from "./auth";
import { db } from "./db";
import { notify } from "./notifications";
import { getRedis } from "./redis";
import { getSession } from "./session";

export class AdminOnlyError extends Error {
  constructor() {
    super("هالعملية للأدمن بس");
    this.name = "AdminOnlyError";
  }
}

/** For admin pages: anyone who is not an ADMIN gets a 404, as if the page did not exist. */
export async function requireAdminPage() {
  const session = await getSession();
  if (!session || session.user.role !== "ADMIN") notFound();
  return session.user;
}

/** For admin actions: checked inside every action, not only in the layout. */
export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.user.role !== "ADMIN") {
    console.warn(`[admin] refused: user ${session?.user.id ?? "anonymous"} is not an admin`);
    throw new AdminOnlyError();
  }
  return session.user;
}

async function log(adminId: string, action: string, targetType: string, targetId: string, reason?: string) {
  await db.adminLog.create({ data: { adminId, action, targetType, targetId, reason } });
}

/** Hides a listing (never deletes it), tells the seller why, and writes the audit log. */
export async function hideListing(adminId: string, listingId: string, reason: string) {
  const listing = await db.listing.update({
    where: { id: listingId },
    data: { status: "HIDDEN" },
    select: { id: true, title: true, sellerId: true },
  });
  await db.report.updateMany({ where: { listingId, status: "OPEN" }, data: { status: "DONE" } });
  await log(adminId, "HIDE_LISTING", "listing", listingId, reason);
  await notify(
    listing.sellerId,
    "listing-hidden",
    { title: "إدارة سوق خبّت إعلانكم", body: `${listing.title} - السبب: ${reason}`, href: "/me" },
    { email: { template: "listing-hidden", data: { listingTitle: listing.title, reason } } },
  );
}

export async function restoreListing(adminId: string, listingId: string) {
  await db.listing.update({ where: { id: listingId }, data: { status: "ACTIVE" } });
  await log(adminId, "RESTORE_LISTING", "listing", listingId);
}

/**
 * Bans a user: sets bannedAt, ends ALL their sessions at once (Better Auth's internal adapter),
 * and hides all their listings.
 */
export async function banUser(adminId: string, userId: string, reason: string) {
  if (adminId === userId) throw new Error("ما فيكم تحظروا حالكم");
  const sessions = await db.session.findMany({ where: { userId }, select: { token: true } });
  await db.user.update({ where: { id: userId }, data: { bannedAt: new Date() } });
  // Remember the ended sessions for a day, so their next click shows "الحساب موقوف".
  const redis = getRedis();
  await Promise.all(sessions.map((s) => redis.set(`banned-session:${s.token}`, userId, "EX", 24 * 3600)));
  const ctx = await auth.$context;
  await ctx.internalAdapter.deleteUserSessions(userId);
  const hidden = await db.listing.updateMany({
    where: { sellerId: userId, status: "ACTIVE" },
    data: { status: "HIDDEN" },
  });
  await log(adminId, "BAN_USER", "user", userId, reason);
  return { sessionsEnded: sessions.length, listingsHidden: hidden.count };
}

export async function unbanUser(adminId: string, userId: string) {
  await db.user.update({ where: { id: userId }, data: { bannedAt: null } });
  await log(adminId, "UNBAN_USER", "user", userId);
}

export async function resolveReport(adminId: string, reportId: string) {
  await db.report.update({ where: { id: reportId }, data: { status: "DONE" } });
  await log(adminId, "RESOLVE_REPORT", "report", reportId);
}

export type DayCount = { day: string; count: number };

/** Statistics from SQL aggregates (video 111). */
export async function getStats() {
  const [usersPerDay, listingsPerDay, perCategory, payments, totals] = await Promise.all([
    db.$queryRaw<DayCount[]>`
      SELECT to_char(d.day, 'YYYY-MM-DD') AS day, count(u.id)::int AS count
      FROM generate_series(current_date - 13, current_date, interval '1 day') AS d(day)
      LEFT JOIN users u ON u."createdAt"::date = d.day::date
      GROUP BY d.day ORDER BY d.day`,
    db.$queryRaw<DayCount[]>`
      SELECT to_char(d.day, 'YYYY-MM-DD') AS day, count(l.id)::int AS count
      FROM generate_series(current_date - 13, current_date, interval '1 day') AS d(day)
      LEFT JOIN listings l ON l."createdAt"::date = d.day::date
      GROUP BY d.day ORDER BY d.day`,
    db.$queryRaw<{ name: string; count: number }[]>`
      SELECT c."nameAr" AS name, count(l.id)::int AS count
      FROM categories c LEFT JOIN listings l ON l."categoryId" = c.id AND l.status = 'ACTIVE'
      GROUP BY c.id ORDER BY count DESC`,
    db.$queryRaw<{ count: number; total: string | null }[]>`
      SELECT count(*)::int AS count, sum(amount)::text AS total FROM payments WHERE status = 'PAID'`,
    db.$queryRaw<{ users: number; listings: number; open_reports: number }[]>`
      SELECT (SELECT count(*) FROM users)::int AS users,
             (SELECT count(*) FROM listings WHERE status = 'ACTIVE')::int AS listings,
             (SELECT count(*) FROM reports WHERE status = 'OPEN')::int AS open_reports`,
  ]);
  return {
    usersPerDay,
    listingsPerDay,
    perCategory,
    paymentsCount: payments[0].count,
    paymentsTotal: Number(payments[0].total ?? 0),
    ...totals[0],
  };
}
