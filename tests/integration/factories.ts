// Small helpers that create fictional test data in the test database.
import { db } from "@/server/db";

let n = 0;
const next = () => ++n;

export async function makeUser(overrides: { role?: "USER" | "ADMIN"; name?: string } = {}) {
  const i = next();
  return db.user.create({
    data: {
      id: `test_user_${i}`,
      name: overrides.name ?? `مستخدم ${i}`,
      email: `user${i}@example.com`,
      emailVerified: true,
      role: overrides.role ?? "USER",
    },
  });
}

export async function makeCategory() {
  const i = next();
  return db.category.create({
    data: {
      id: `test_cat_${i}`,
      slug: `cat-${i}`,
      nameAr: "موبايلات",
      nameEn: "Mobiles",
      icon: "smartphone",
    },
  });
}

export async function makeListing(sellerId: string, categoryId: string, title = "آيفون 13 بحالة ممتازة") {
  const i = next();
  return db.listing.create({
    data: {
      id: `test_lst_${i}`,
      title,
      description: "وصف تجريبي طويل بما يكفي للإعلان في الاختبار.",
      price: 450,
      city: "دمشق",
      condition: "USED",
      sellerId,
      categoryId,
      images: {
        create: [
          {
            id: `test_img_${i}`,
            key: `seed/x/${i}.webp`,
            thumbKey: `seed/x/${i}-thumb.webp`,
            width: 1200,
            height: 900,
            position: 0,
          },
        ],
      },
    },
    include: { images: true },
  });
}

/** A valid update payload for listingSchema, keeping the existing image. */
export function updatePayload(imageId: string, categoryId: string, price = 420) {
  return {
    title: "آيفون 13 بحالة ممتازة",
    description: "وصف تجريبي طويل بما يكفي للإعلان في الاختبار.",
    price,
    city: "دمشق",
    categoryId,
    condition: "USED",
    images: [{ id: imageId }],
  };
}
