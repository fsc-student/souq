import { describe, expect, it } from "vitest";
import { formatPrice } from "@/lib/format";

describe("formatPrice", () => {
  it("shows USD with Latin digits in Arabic", () => {
    expect(formatPrice(1250)).toBe("1,250 $");
    expect(formatPrice(1250)).not.toMatch(/[٠-٩]/); // no Arabic-Indic digits
  });

  it("keeps two decimals only when needed", () => {
    expect(formatPrice(19.5)).toBe("19.50 $");
    expect(formatPrice("320")).toBe("320 $");
  });

  it("formats English prices", () => {
    expect(formatPrice(1250, "en")).toBe("$1,250");
  });

  it("refuses values that are not numbers", () => {
    expect(() => formatPrice("abc")).toThrow(RangeError);
  });
});
