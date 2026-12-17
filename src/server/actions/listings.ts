"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { listingSchema } from "@/lib/schemas/listing";
import * as listings from "../listings";
import { requireUser } from "../session";

export type ListingFormState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
  forbidden?: boolean;
};

function readPayload(formData: FormData) {
  try {
    return JSON.parse(String(formData.get("payload") ?? "{}"));
  } catch {
    return {};
  }
}

function toState(e: unknown): ListingFormState {
  if (e instanceof z.ZodError) return { fieldErrors: z.flattenError(e).fieldErrors };
  if (e instanceof listings.ForbiddenError) return { error: e.message, forbidden: true };
  if (e instanceof listings.NotFoundError) return { error: e.message };
  console.error("[listings] unexpected error", e);
  return { error: "صار خطأ، جرّبوا مرة تانية" };
}

export async function createListingAction(
  _prev: ListingFormState,
  formData: FormData,
): Promise<ListingFormState> {
  const user = await requireUser("/listings/new");
  const payload = readPayload(formData);
  // The same Zod schema as the form, checked again on the server.
  const parsed = listingSchema.safeParse(payload);
  if (!parsed.success) return { fieldErrors: z.flattenError(parsed.error).fieldErrors };

  let id: string;
  try {
    id = await listings.createListing(user, parsed.data);
  } catch (e) {
    return toState(e);
  }
  revalidatePath("/");
  redirect(`/listings/${id}`);
}

export async function updateListingAction(
  _prev: ListingFormState,
  formData: FormData,
): Promise<ListingFormState> {
  const listingId = String(formData.get("listingId"));
  const user = await requireUser(`/listings/${listingId}/edit`);
  try {
    await listings.updateListing(user, listingId, readPayload(formData));
  } catch (e) {
    if (e instanceof listings.ForbiddenError) {
      console.warn(`[listings] refused update of ${listingId} by user ${user.id}: not the seller`);
    }
    return toState(e);
  }
  revalidatePath(`/listings/${listingId}`);
  redirect(`/listings/${listingId}`);
}

export async function deleteListingAction(listingId: string): Promise<ListingFormState> {
  const user = await requireUser("/me");
  try {
    await listings.deleteListing(user, listingId);
  } catch (e) {
    if (e instanceof listings.ForbiddenError) {
      console.warn(`[listings] refused delete of ${listingId} by user ${user.id}: not the seller`);
    }
    return toState(e);
  }
  revalidatePath("/me");
  revalidatePath("/");
  return {};
}
