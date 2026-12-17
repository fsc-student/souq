import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { normalizeArabic } from "@/lib/arabic";
import { PAGE_SIZE, type SearchParams } from "@/lib/schemas/search";
import { db } from "./db";
import { toCard } from "./queries";

type Row = { id: string; total: bigint };

/**
 * Search with PostgreSQL:
 * 1. full-text search on the generated "search" column (normalised Arabic and English),
 * 2. if nothing matches, a trigram fallback on the normalised title, so typos still find results.
 * Featured listings always come first.
 */
export async function searchListings(params: SearchParams) {
  const q = params.q ? normalizeArabic(params.q) : undefined;

  const filters: Prisma.Sql[] = [Prisma.sql`l.status = 'ACTIVE'`];
  if (params.category) filters.push(Prisma.sql`c.slug = ${params.category}`);
  if (params.city) filters.push(Prisma.sql`l.city = ${params.city}`);
  if (params.min !== undefined) filters.push(Prisma.sql`l.price >= ${params.min}`);
  if (params.max !== undefined) filters.push(Prisma.sql`l.price <= ${params.max}`);
  const where = Prisma.join(filters, " AND ");

  const sort = params.sort ?? (q ? "relevance" : "new");
  const featuredFirst = Prisma.sql`COALESCE(l."featuredUntil" > now(), false) DESC`;
  const offset = (params.page - 1) * PAGE_SIZE;

  async function run(match: Prisma.Sql, relevance: Prisma.Sql) {
    const orderBy = {
      relevance: Prisma.sql`${featuredFirst}, ${relevance} DESC, l."createdAt" DESC`,
      new: Prisma.sql`${featuredFirst}, l."createdAt" DESC`,
      price_asc: Prisma.sql`${featuredFirst}, l.price ASC, l."createdAt" DESC`,
      price_desc: Prisma.sql`${featuredFirst}, l.price DESC, l."createdAt" DESC`,
    }[sort];
    return db.$queryRaw<Row[]>`
      SELECT l.id, count(*) OVER () AS total
      FROM listings l
      JOIN categories c ON c.id = l."categoryId"
      WHERE ${where} AND ${match}
      ORDER BY ${orderBy}
      LIMIT ${PAGE_SIZE} OFFSET ${offset}`;
  }

  let mode: "all" | "fulltext" | "similar" = "all";
  let rows: Row[];
  if (!q) {
    rows = await run(Prisma.sql`true`, Prisma.sql`0`);
  } else {
    mode = "fulltext";
    const tsq = Prisma.sql`websearch_to_tsquery('simple', ${q})`;
    rows = await run(Prisma.sql`l.search @@ ${tsq}`, Prisma.sql`ts_rank(l.search, ${tsq})`);
    if (rows.length === 0 && params.page === 1) {
      // Fallback for typos: "ايفوم" is close enough to "ايفون" (pg_trgm, word similarity).
      mode = "similar";
      rows = await run(Prisma.sql`${q} <% l."titleNorm"`, Prisma.sql`word_similarity(${q}, l."titleNorm")`);
    }
  }

  const total = rows.length ? Number(rows[0].total) : 0;
  const byId = await db.listing.findMany({
    where: { id: { in: rows.map((r) => r.id) } },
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
  });
  const map = new Map(byId.map((l) => [l.id, l]));
  const listings = rows.flatMap((r) => (map.has(r.id) ? [toCard(map.get(r.id)!)] : []));

  return { listings, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), page: params.page, mode, sort };
}
