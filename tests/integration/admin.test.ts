import { beforeEach, describe, expect, it, vi } from "vitest";
import { hideListingAction } from "@/server/actions/admin";
import { db } from "@/server/db";
import { getSession } from "@/server/session";
import { makeCategory, makeListing, makeUser } from "./factories";

// Server Actions can be called directly, without the admin page. We pretend to be
// different users by replacing the session reader, then call the action itself.
vi.mock("@/server/session", () => ({ getSession: vi.fn(), requireUser: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

function signInAs(user: { id: string; name: string; role: string }) {
  vi.mocked(getSession).mockResolvedValue({ user, session: {} } as Awaited<ReturnType<typeof getSession>>);
}

describe("admin only", () => {
  beforeEach(() => vi.mocked(getSession).mockReset());

  it("refuses the hide action for a normal user", async () => {
    const seller = await makeUser();
    const omar = await makeUser({ name: "عمر" });
    const listing = await makeListing(seller.id, (await makeCategory()).id);
    signInAs(omar);

    const result = await hideListingAction(listing.id, "احتيال");

    expect(result).toEqual({ error: "هالعملية للأدمن بس" });
    expect((await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).status).toBe("ACTIVE");
  });

  it("refuses the hide action without a session", async () => {
    const seller = await makeUser();
    const listing = await makeListing(seller.id, (await makeCategory()).id);
    vi.mocked(getSession).mockResolvedValue(null);

    expect(await hideListingAction(listing.id, "احتيال")).toEqual({ error: "هالعملية للأدمن بس" });
  });

  it("lets an admin hide a listing, with a reason in the audit log", async () => {
    const seller = await makeUser();
    const sara = await makeUser({ name: "سارة", role: "ADMIN" });
    const listing = await makeListing(seller.id, (await makeCategory()).id);
    signInAs(sara);

    expect(await hideListingAction(listing.id, "احتيال")).toEqual({ ok: true });

    expect((await db.listing.findUniqueOrThrow({ where: { id: listing.id } })).status).toBe("HIDDEN");
    const log = await db.adminLog.findFirstOrThrow({ where: { targetId: listing.id } });
    expect(log).toMatchObject({ adminId: sara.id, action: "HIDE_LISTING", reason: "احتيال" });
  });
});
