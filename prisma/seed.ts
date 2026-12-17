// Seed Souq with fictional demo data. Safe to run many times (idempotent).
import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { makeListingImages } from "../src/server/images";
import { createPrisma } from "../src/server/prisma";
import { putObject } from "../src/server/storage";
import { artKindFor, drawListingSvg } from "./seed-art";
import {
  categories,
  generatedSellers,
  listings,
  namedUsers,
  spamListing,
  spammer,
  type SeedListing,
} from "./seed-data";

const db = createPrisma();
const DAY = 24 * 60 * 60 * 1000;
export const DEMO_PASSWORD = "demo-pass-2026"; // fictional demo password for every seeded user

export function listingId(index: number) {
  return `lst_${String(index + 1).padStart(3, "0")}`;
}

async function main() {
  const now = Date.now();

  for (const c of categories) {
    await db.category.upsert({ where: { id: c.id }, update: c, create: c });
  }

  const users = [...namedUsers, ...generatedSellers, spammer];
  // Hashed once with Better Auth's own helper, so the demo logins work.
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  for (const [i, u] of users.entries()) {
    const data = {
      name: u.name,
      email: u.email,
      emailVerified: true,
      city: u.city,
      phone: u.phone ?? null,
      role: u.role ?? "USER",
      bannedAt: null,
    };
    await db.user.upsert({
      where: { id: u.id },
      update: data,
      // Spread the join dates over the last 30 days for the admin stats.
      create: { id: u.id, ...data, createdAt: new Date(now - ((i * 2) % 30) * DAY) },
    });
    await db.account.upsert({
      where: { id: `acc_${u.id}` },
      update: { password: passwordHash },
      create: {
        id: `acc_${u.id}`,
        accountId: u.id,
        providerId: "credential",
        userId: u.id,
        password: passwordHash,
      },
    });
  }

  const all: [string, SeedListing][] = [
    ...listings.map((l, i) => [listingId(i), l] as [string, SeedListing]),
    ["lst_spam", spamListing],
  ];

  let imageCount = 0;
  for (const [id, l] of all) {
    const data = {
      title: l.title,
      description: l.description,
      price: l.price,
      city: l.city,
      condition: l.condition,
      categoryId: l.category,
      sellerId: l.seller,
      status: "ACTIVE" as const,
      featuredUntil: l.featuredDays ? new Date(now + l.featuredDays * DAY) : null,
    };
    await db.listing.upsert({
      where: { id },
      update: data,
      create: { id, ...data, createdAt: new Date(now - l.daysAgo * DAY - 3600_000) },
    });

    // Drawn images: rendered from SVG with sharp, uploaded to object storage
    // as a large WebP (1200 px) and a thumbnail (400 px).
    await db.listingImage.deleteMany({ where: { listingId: id } });
    const kind = artKindFor(l.category, l.title);
    const seed = [...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
    for (let n = 0; n < l.images; n++) {
      const svg = Buffer.from(drawListingSvg(kind, n, seed));
      const img = await makeListingImages(svg);
      const key = `seed/${id}/${n}.webp`;
      const thumbKey = `seed/${id}/${n}-thumb.webp`;
      await putObject(key, img.large, "image/webp");
      await putObject(thumbKey, img.thumb, "image/webp");
      await db.listingImage.create({
        data: {
          id: `${id}_img${n}`,
          listingId: id,
          key,
          thumbKey,
          width: img.width,
          height: img.height,
          position: n,
        },
      });
    }
    imageCount += l.images;
  }

  // A few favourites for Omar.
  for (const listing of ["lst_003", "lst_022", "lst_032"]) {
    await db.favourite.upsert({
      where: { userId_listingId: { userId: "user_omar", listingId: listing } },
      update: {},
      create: { userId: "user_omar", listingId: listing },
    });
  }

  // A few conversations between buyers and sellers (none on Leila's listings).
  const chats = [
    {
      id: "conv_001",
      listingId: "lst_001",
      buyerId: "user_omar",
      sellerId: "user_seller02",
      messages: [
        ["user_omar", "مرحبا، السعر قابل للتفاوض؟"],
        ["user_seller02", "أهلين، بنزل شوي إذا جيت تشوفه اليوم."],
      ],
    },
    {
      id: "conv_002",
      listingId: "lst_032",
      buyerId: "user_seller05",
      sellerId: "user_seller11",
      messages: [
        ["user_seller05", "الكنبة لسا موجودة؟"],
        ["user_seller11", "إيه موجودة، أهلا وسهلا."],
      ],
    },
    {
      id: "conv_003",
      listingId: "lst_022",
      buyerId: "user_seller12",
      sellerId: "user_seller09",
      messages: [["user_seller12", "Is the laptop still available?"]],
    },
  ] as const;
  let messageCount = 0;
  for (const c of chats) {
    const last = new Date(now - DAY);
    await db.conversation.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        listingId: c.listingId,
        buyerId: c.buyerId,
        sellerId: c.sellerId,
        lastMessageAt: last,
      },
    });
    await db.message.deleteMany({ where: { conversationId: c.id } });
    await db.message.createMany({
      data: c.messages.map(([senderId, body], i) => ({
        conversationId: c.id,
        senderId,
        body,
        createdAt: new Date(last.getTime() - (c.messages.length - i) * 60_000),
        readAt: new Date(last.getTime()),
      })),
    });
    messageCount += c.messages.length;
  }

  // One open report, on the spam listing.
  await db.report.upsert({
    where: { id: "rep_001" },
    update: { status: "OPEN" },
    create: {
      id: "rep_001",
      listingId: "lst_spam",
      reporterId: "user_seller03",
      reason: "إعلان احتيال، ما في منتج حقيقي",
    },
  });

  console.log(
    `Seeded: ${categories.length} categories, ${users.length} users, ${all.length} listings, ` +
      `${imageCount} images, ${chats.length} conversations, ${messageCount} messages, ` +
      `3 favourites, 1 open report`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
