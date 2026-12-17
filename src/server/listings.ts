import "server-only";
import { randomUUID } from "node:crypto";
import { IMAGE_MAX_BYTES, listingSchema, type ListingInput } from "@/lib/schemas/listing";
import { db } from "./db";
import { makeListingImages } from "./images";
import { deleteObjects, getObject, putObject } from "./storage";

export class ForbiddenError extends Error {
  constructor(message = "ما إلكم صلاحية على هالإعلان") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "الإعلان مش موجود") {
    super(message);
    this.name = "NotFoundError";
  }
}

type Actor = { id: string; role?: string | null };

/**
 * Turns uploaded originals into a large WebP and a thumbnail with sharp,
 * reads their real width and height, and removes the original upload.
 */
async function processUploads(userId: string, listingId: string, keys: string[]) {
  const processed: { key: string; thumbKey: string; width: number; height: number; original: string }[] = [];
  for (const original of keys) {
    // A user can only attach files they uploaded themselves.
    if (!original.startsWith(`uploads/${userId}/`)) throw new ForbiddenError("صورة مش إلكم");
    const buffer = await getObject(original);
    if (buffer.byteLength > IMAGE_MAX_BYTES) throw new Error("حجم الصورة أكبر من 8 ميغا");
    const img = await makeListingImages(buffer);
    const id = randomUUID();
    const key = await putObject(`listings/${listingId}/${id}.webp`, img.large, "image/webp");
    const thumbKey = await putObject(`listings/${listingId}/${id}-thumb.webp`, img.thumb, "image/webp");
    processed.push({ key, thumbKey, width: img.width, height: img.height, original });
  }
  return processed;
}

export async function createListing(actor: Actor, input: unknown) {
  const data = listingSchema.parse(input);
  const listingId = `lst_${randomUUID().replaceAll("-", "").slice(0, 20)}`;
  const uploads = data.images.flatMap((i) => ("key" in i ? [i.key] : []));
  const processed = await processUploads(actor.id, listingId, uploads);

  await db.listing.create({
    data: {
      id: listingId,
      title: data.title,
      description: data.description,
      price: data.price,
      city: data.city,
      condition: data.condition,
      categoryId: data.categoryId,
      sellerId: actor.id,
      images: {
        create: processed.map((p, position) => ({
          key: p.key,
          thumbKey: p.thumbKey,
          width: p.width,
          height: p.height,
          position,
        })),
      },
    },
  });
  await deleteObjects(processed.map((p) => p.original)).catch(() => {});
  return listingId;
}

/** Loads a listing and checks that the person asking is its seller. */
export async function getOwnListing(actor: Actor, listingId: string) {
  const listing = await db.listing.findUnique({ where: { id: listingId }, include: { images: true } });
  if (!listing) throw new NotFoundError();
  // The ownership check (the IDOR lesson): the listing ID comes from the request, so never trust it alone.
  if (listing.sellerId !== actor.id) throw new ForbiddenError();
  return listing;
}

export async function updateListing(actor: Actor, listingId: string, input: unknown) {
  const listing = await getOwnListing(actor, listingId);
  const data: ListingInput = listingSchema.parse(input);

  const keptIds = data.images.flatMap((i) => ("id" in i ? [i.id] : []));
  const existing = new Map(listing.images.map((img) => [img.id, img]));
  if (keptIds.some((id) => !existing.has(id))) throw new ForbiddenError("صورة مش تبع هالإعلان");

  const uploads = data.images.flatMap((i) => ("key" in i ? [i.key] : []));
  const processed = await processUploads(actor.id, listingId, uploads);
  const removed = listing.images.filter((img) => !keptIds.includes(img.id));

  let next = 0;
  const order = data.images.map((i) => ("id" in i ? { id: i.id } : { upload: processed[next++] }));

  await db.$transaction([
    db.listing.update({
      where: { id: listingId },
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        city: data.city,
        condition: data.condition,
        categoryId: data.categoryId,
      },
    }),
    db.listingImage.deleteMany({ where: { id: { in: removed.map((r) => r.id) } } }),
    ...order.map((item, position) =>
      "id" in item
        ? db.listingImage.update({ where: { id: item.id }, data: { position } })
        : db.listingImage.create({
            data: {
              listingId,
              key: item.upload!.key,
              thumbKey: item.upload!.thumbKey,
              width: item.upload!.width,
              height: item.upload!.height,
              position,
            },
          }),
    ),
  ]);

  await deleteObjects([
    ...removed.flatMap((r) => [r.key, r.thumbKey]),
    ...processed.map((p) => p.original),
  ]).catch(() => {});
}

export async function deleteListing(actor: Actor, listingId: string) {
  const listing = await getOwnListing(actor, listingId);
  await db.listing.delete({ where: { id: listingId } });
  // Delete the photos together with the listing, so no files are left behind.
  await deleteObjects(listing.images.flatMap((img) => [img.key, img.thumbKey])).catch(() => {});
}
