import "server-only";
import { db } from "./db";
import { publicUrl } from "./storage";

export async function getCategories() {
  return db.category.findMany({ orderBy: { nameAr: "asc" } });
}

const cardSelect = {
  id: true,
  title: true,
  price: true,
  currency: true,
  city: true,
  createdAt: true,
  featuredUntil: true,
  images: { orderBy: { position: "asc" }, take: 1, select: { thumbKey: true, width: true, height: true } },
} as const;

type CardRow = {
  id: string;
  title: string;
  price: { toString(): string };
  currency: string;
  city: string;
  createdAt: Date;
  featuredUntil: Date | null;
  images: { thumbKey: string; width: number; height: number }[];
};

/** The shape every listing card needs (plain values, safe to pass to Client Components). */
export function toCard(row: CardRow) {
  const cover = row.images[0];
  return {
    id: row.id,
    title: row.title,
    price: Number(row.price.toString()),
    currency: row.currency,
    city: row.city,
    createdAt: row.createdAt.toISOString(),
    featured: !!row.featuredUntil && row.featuredUntil > new Date(),
    thumb: cover
      ? { src: publicUrl(cover.thumbKey), width: 400, height: Math.round((400 * cover.height) / cover.width) }
      : null,
  };
}
export type ListingCardData = ReturnType<typeof toCard>;

export async function getLatestListings(take = 12) {
  const rows = await db.listing.findMany({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    take,
    select: cardSelect,
  });
  return rows.map(toCard);
}

export async function getFeaturedListings(take = 8) {
  const rows = await db.listing.findMany({
    where: { status: "ACTIVE", featuredUntil: { gt: new Date() } },
    orderBy: { featuredUntil: "desc" },
    take,
    select: cardSelect,
  });
  return rows.map(toCard);
}

export async function getSellerListings(sellerId: string) {
  const rows = await db.listing.findMany({
    where: { sellerId },
    orderBy: { createdAt: "desc" },
    select: { ...cardSelect, status: true },
  });
  return rows.map((r) => ({ ...toCard(r), status: r.status }));
}

export { cardSelect };
