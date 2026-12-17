import { describe, expect, it } from "vitest";
import { normalizeArabic } from "@/lib/arabic";

describe("normalizeArabic", () => {
  it("unifies the alef forms", () => {
    expect(normalizeArabic("آيفون")).toBe("ايفون");
    expect(normalizeArabic("أحمد إبراهيم")).toBe("احمد ابراهيم");
  });

  it("turns taa marbuta into haa, and alef maqsura into yaa", () => {
    expect(normalizeArabic("سيارة")).toBe("سياره");
    expect(normalizeArabic("مستشفى")).toBe("مستشفي");
  });

  it("removes diacritics and tatweel", () => {
    expect(normalizeArabic("سيّارة")).toBe("سياره");
    expect(normalizeArabic("مُسْتَعْمَل")).toBe("مستعمل");
    expect(normalizeArabic("جديـــد")).toBe("جديد");
  });

  it("lower-cases English and tidies spaces", () => {
    expect(normalizeArabic("  iPhone   14 ")).toBe("iphone 14");
  });

  it("makes the spellings people type match", () => {
    expect(normalizeArabic("آيفون")).toBe(normalizeArabic("ايفون"));
    expect(normalizeArabic("سيّارة")).toBe(normalizeArabic("سياره"));
  });
});
