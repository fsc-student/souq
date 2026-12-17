import type { Db } from "../prisma";

/** Ends featuring for listings whose 7 days are over. Returns how many changed. */
export async function expireFeatured(db: Db, now = new Date()) {
  const { count } = await db.listing.updateMany({
    where: { featuredUntil: { lte: now } },
    data: { featuredUntil: null },
  });
  return count;
}
