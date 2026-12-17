import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import type { Metadata } from "next";
import Link from "next/link";
import { DeleteListingButton } from "@/components/DeleteListingButton";
import { FavouriteButton } from "@/components/FavouriteButton";
import { ListingCard } from "@/components/ListingCard";
import { db } from "@/server/db";
import { getFavourites } from "@/server/favourites";
import { getSellerListings } from "@/server/queries";
import { requireUser } from "@/server/session";
import { publicUrl } from "@/server/storage";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "حسابي" };

export default function MePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Me />
    </Suspense>
  );
}

async function Me() {
  const sessionUser = await requireUser("/me");
  const [user, myListings, favourites] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: sessionUser.id } }),
    getSellerListings(sessionUser.id),
    getFavourites(sessionUser.id),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">حسابي</h1>
      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          city: user.city ?? "",
          phone: user.phone ?? "",
          imageUrl: user.image ? publicUrl(user.image) : null,
        }}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">إعلاناتي ({myListings.length})</h2>
          <Link href="/listings/new" className="btn-primary">
            انشر إعلان
          </Link>
        </div>
        {myListings.length === 0 ? (
          <p className="text-slate-500">ما عندكم إعلانات لسا.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="my-listings">
            {myListings.map((l) => (
              <li key={l.id} className="space-y-2">
                <ListingCard listing={l} />
                {l.status !== "ACTIVE" && (
                  <p className="text-xs text-amber-700">{l.status === "HIDDEN" ? "مخفي" : "مباع"}</p>
                )}
                <div className="flex gap-2">
                  <Link href={`/listings/${l.id}/edit`} className="btn-outline">
                    تعديل
                  </Link>
                  <DeleteListingButton listingId={l.id} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4" id="favourites">
        <h2 className="text-xl font-bold">مفضّلتي ({favourites.length})</h2>
        {favourites.length === 0 ? (
          <p className="text-slate-500">ما في شي بالمفضّلة لسا. كبسوا على القلب بأي إعلان.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="favourites">
            {favourites.map((l) => (
              <li key={l.id} className="space-y-2">
                <ListingCard listing={l} />
                <FavouriteButton listingId={l.id} initial={true} loginHref="/login?callbackUrl=%2Fme" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
