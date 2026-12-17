import { describe, expect, it } from "vitest";
import { db } from "@/server/db";
import { createListing, deleteListing, ForbiddenError, updateListing } from "@/server/listings";
import { makeCategory, makeListing, makeUser, updatePayload } from "./factories";

describe("listing ownership", () => {
  it("lets the seller update the price", async () => {
    const leila = await makeUser({ name: "ليلى" });
    const cat = await makeCategory();
    const listing = await makeListing(leila.id, cat.id);

    await updateListing(leila, listing.id, updatePayload(listing.images[0].id, cat.id, 420));

    const after = await db.listing.findUniqueOrThrow({ where: { id: listing.id } });
    expect(Number(after.price)).toBe(420);
  });

  it("refuses an update from another user and changes nothing", async () => {
    const leila = await makeUser({ name: "ليلى" });
    const omar = await makeUser({ name: "عمر" });
    const cat = await makeCategory();
    const listing = await makeListing(leila.id, cat.id);

    await expect(
      updateListing(omar, listing.id, updatePayload(listing.images[0].id, cat.id, 1)),
    ).rejects.toThrow(ForbiddenError);

    const after = await db.listing.findUniqueOrThrow({ where: { id: listing.id } });
    expect(Number(after.price)).toBe(450);
  });

  it("refuses a delete from another user", async () => {
    const leila = await makeUser();
    const omar = await makeUser();
    const cat = await makeCategory();
    const listing = await makeListing(leila.id, cat.id);

    await expect(deleteListing(omar, listing.id)).rejects.toThrow(ForbiddenError);
    expect(await db.listing.count({ where: { id: listing.id } })).toBe(1);
  });

  it("refuses to attach a photo uploaded by someone else", async () => {
    const leila = await makeUser();
    const omar = await makeUser();
    const cat = await makeCategory();

    await expect(
      createListing(omar, {
        title: "إعلان بصورة مش إلي",
        description: "محاولة استعمال صورة رفعها مستخدم تاني.",
        price: 10,
        city: "حلب",
        categoryId: cat.id,
        condition: "USED",
        images: [{ key: `uploads/${leila.id}/photo.jpg` }],
      }),
    ).rejects.toThrow(ForbiddenError);
    expect(await db.listing.count()).toBe(0);
  });
});
