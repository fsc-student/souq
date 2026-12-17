import { z } from "zod";
import { CITIES } from "../cities";

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const profileSchema = z.object({
  name: z.string().trim().min(2, "الاسم لازم يكون حرفين على الأقل").max(50, "الاسم طويل كتير"),
  city: z.union([z.enum(CITIES, "اختاروا مدينة من القائمة"), z.literal("")]),
  phone: z.union([
    z
      .string()
      .trim()
      .regex(/^\+?[0-9 ]{7,20}$/, "رقم التلفون مش صحيح"),
    z.literal(""),
  ]),
});

/** Checks an uploaded avatar file. Returns an Arabic error message, or null when it is fine. */
export function checkAvatarFile(file: { type: string; size: number }): string | null {
  if (!(AVATAR_TYPES as readonly string[]).includes(file.type)) return "الصورة لازم تكون JPEG أو PNG أو WebP";
  if (file.size > AVATAR_MAX_BYTES) return "حجم الصورة أكبر من 5 ميغا";
  return null;
}
