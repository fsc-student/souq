"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { checkAvatarFile, profileSchema } from "@/lib/schemas/profile";
import { db } from "../db";
import { makeAvatar } from "../images";
import { requireUser } from "../session";
import { deleteObjects, putObject } from "../storage";

export type ProfileState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string[]> };

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  // Checked on the server every time, not only in the browser.
  const user = await requireUser("/me");

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    city: formData.get("city") ?? "",
    phone: formData.get("phone") ?? "",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  let image: string | undefined;
  const file = formData.get("avatar");
  if (file instanceof File && file.size > 0) {
    const problem = checkAvatarFile(file);
    if (problem) return { error: problem };
    let avatar: Buffer;
    try {
      avatar = await makeAvatar(Buffer.from(await file.arrayBuffer()));
    } catch {
      return { error: "ما قدرنا نقرا الصورة، جرّبوا صورة تانية" };
    }
    image = await putObject(`avatars/${user.id}/${randomUUID()}.webp`, avatar, "image/webp");
    if (user.image) await deleteObjects([user.image]).catch(() => {});
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      city: parsed.data.city || null,
      phone: parsed.data.phone || null,
      ...(image ? { image } : {}),
    },
  });
  revalidatePath("/me");
  return { ok: true };
}
