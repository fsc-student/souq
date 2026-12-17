import { z } from "zod";
import { CITIES } from "../cities";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_MAX_BYTES = 8 * 1024 * 1024; // 8 MB per photo
export const MAX_IMAGES = 8;

// One schema for the listing form: used in the browser (instant messages)
// and again on the server (the form can be skipped by sending requests directly).
export const listingSchema = z.object({
  title: z.string().trim().min(5, "العنوان لازم يكون 5 أحرف على الأقل").max(80, "العنوان أطول من 80 حرف"),
  description: z
    .string()
    .trim()
    .min(20, "الوصف لازم يكون 20 حرف على الأقل")
    .max(2000, "الوصف أطول من 2000 حرف"),
  price: z.coerce
    .number("السعر لازم يكون رقم")
    .positive("السعر لازم يكون أكبر من صفر")
    .max(10_000_000, "السعر كبير كتير"),
  city: z.enum(CITIES, "اختاروا مدينة من القائمة"),
  categoryId: z.string().min(1, "اختاروا تصنيف"),
  condition: z.enum(["NEW", "USED"], "اختاروا الحالة"),
  // The first image is the cover. Existing images have an id; new uploads have a key.
  images: z
    .array(z.union([z.object({ id: z.string().min(1) }), z.object({ key: z.string().min(1) })]))
    .min(1, "زيدوا صورة وحدة على الأقل")
    .max(MAX_IMAGES, `الحد الأقصى ${MAX_IMAGES} صور`),
});

export type ListingInput = z.infer<typeof listingSchema>;

export const presignSchema = z.object({
  contentType: z.enum(IMAGE_TYPES, "الملف لازم يكون صورة JPEG أو PNG أو WebP"),
  size: z.number().int().positive().max(IMAGE_MAX_BYTES, "حجم الصورة أكبر من 8 ميغا"),
});
