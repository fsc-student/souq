import "server-only";
import { db } from "./db";
import { toCard } from "./queries";

export async function isFavourite(userId: string, listingId: string) {
  const row = await db.favourite.findUnique({ where: { userId_listingId: { userId, listingId } } });
  return !!row;
}

export async function setFavourite(userId: string, listingId: string, on: boolean) {
  if (on) {
    const listing = await db.listing.findUnique({ where: { id: listingId }, select: { status: true } });
    if (!listing || listing.status !== "ACTIVE") throw new Error("الإعلان مش متاح");
    await db.favourite.upsert({
      where: { userId_listingId: { userId, listingId } },
      update: {},
      create: { userId, listingId },
    });
  } else {
    await db.favourite.deleteMany({ where: { userId, listingId } });
  }
  return on;
}

export async function getFavourites(userId: string) {
  const rows = await db.favourite.findMany({
    where: { userId, listing: { status: "ACTIVE" } },
    orderBy: { createdAt: "desc" },
    select: {
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          currency: true,
          city: true,
          createdAt: true,
          featuredUntil: true,
          images: {
            orderBy: { position: "asc" },
            take: 1,
            select: { thumbKey: true, width: true, height: true },
          },
        },
      },
    },
  });
  return rows.map((r) => toCard(r.listing));
}
