"use server";

import { revalidatePath } from "next/cache";
import { setFavourite } from "../favourites";
import { getSession } from "../session";

export type FavouriteResult =
  { ok: true; favourite: boolean } | { ok: false; error: string; needsLogin?: boolean };

export async function toggleFavouriteAction(listingId: string, favourite: boolean): Promise<FavouriteResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "سجّلوا الدخول لتحفظوا بالمفضّلة", needsLogin: true };
  try {
    await setFavourite(session.user.id, listingId, favourite);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "صار خطأ" };
  }
  revalidatePath("/me");
  return { ok: true, favourite };
}
