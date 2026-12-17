import { describe, expect, it } from "vitest";
import { isFeatured, nextFeaturedUntil } from "@/lib/featured";

const now = new Date("2026-12-16T12:00:00Z");

describe("featuring dates", () => {
  it("starts 7 days from now", () => {
    expect(nextFeaturedUntil(null, now).toISOString()).toBe("2026-12-23T12:00:00.000Z");
  });

  it("adds 7 days to a featuring that has not ended yet", () => {
    expect(nextFeaturedUntil(new Date("2026-12-18T12:00:00Z"), now).toISOString()).toBe(
      "2026-12-25T12:00:00.000Z",
    );
  });

  it("knows when featuring has ended", () => {
    expect(isFeatured(new Date("2026-12-17T00:00:00Z"), now)).toBe(true);
    expect(isFeatured(new Date("2026-12-16T11:59:00Z"), now)).toBe(false);
    expect(isFeatured(null, now)).toBe(false);
  });
});
