import { describe, expect, it } from "vitest";
import { listingSchema, presignSchema } from "@/lib/schemas/listing";
import { parseSearchParams, searchHref } from "@/lib/schemas/search";

const valid = {
  title: "آيفون 13 بحالة ممتازة",
  description: "ذاكرة 128 غيغا، البطارية 88 بالمية، بدون خدوش.",
  price: "450",
  city: "دمشق",
  categoryId: "cat_mobiles",
  condition: "USED",
  images: [{ key: "uploads/u1/a.jpg" }],
};

describe("listingSchema", () => {
  it("accepts a valid listing and turns the price into a number", () => {
    const parsed = listingSchema.parse(valid);
    expect(parsed.price).toBe(450);
  });

  it.each([
    ["a short title", { title: "آيف" }, "العنوان لازم يكون 5 أحرف على الأقل"],
    ["a zero price", { price: "0" }, "السعر لازم يكون أكبر من صفر"],
    ["a city not in the list", { city: "باريس" }, "اختاروا مدينة من القائمة"],
    ["no images", { images: [] }, "زيدوا صورة وحدة على الأقل"],
    ["nine images", { images: Array.from({ length: 9 }, (_, i) => ({ key: `k${i}` })) }, "الحد الأقصى 8 صور"],
  ])("refuses %s", (_name, change, message) => {
    const result = listingSchema.safeParse({ ...valid, ...change });
    expect(result.success).toBe(false);
    expect(result.error!.issues[0].message).toBe(message);
  });
});

describe("presignSchema", () => {
  it("accepts a JPEG under 8 MB", () => {
    expect(presignSchema.safeParse({ contentType: "image/jpeg", size: 2_000_000 }).success).toBe(true);
  });
  it("refuses a PDF and a 12 MB photo", () => {
    expect(presignSchema.safeParse({ contentType: "application/pdf", size: 1000 }).success).toBe(false);
    expect(presignSchema.safeParse({ contentType: "image/png", size: 12 * 1024 * 1024 }).success).toBe(false);
  });
});

describe("search params", () => {
  it("reads the filters from the URL", () => {
    expect(
      parseSearchParams({ q: "ايفون", city: "حلب", min: "100", max: "500", sort: "price_asc", page: "2" }),
    ).toEqual({
      q: "ايفون",
      city: "حلب",
      min: 100,
      max: 500,
      sort: "price_asc",
      page: 2,
      category: undefined,
    });
  });

  it("drops broken values instead of failing", () => {
    const p = parseSearchParams({ city: "باريس", min: "-5", sort: "random", page: "abc" });
    expect(p).toMatchObject({ city: undefined, min: undefined, sort: undefined, page: 1 });
  });

  it("builds clean links without empty values or page 1", () => {
    expect(searchHref({ q: "ايفون", city: "", page: 1 })).toBe("/search?q=%D8%A7%D9%8A%D9%81%D9%88%D9%86");
    expect(searchHref({})).toBe("/search");
  });
});
