import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { CalendarDays, MapPin, MessageCircle, Tag } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { ContactSellerButton } from "@/components/ContactSellerButton";
import { DeleteListingButton } from "@/components/DeleteListingButton";
import { FavouriteButton } from "@/components/FavouriteButton";
import { FeatureButton } from "@/components/FeatureButton";
import { Gallery } from "@/components/Gallery";
import { ReportButton } from "@/components/ReportButton";
import { ShareButton } from "@/components/ShareButton";
import { isFeatured } from "@/lib/featured";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";
import { isFavourite } from "@/server/favourites";
import { getSession } from "@/server/session";
import { publicUrl } from "@/server/storage";

// The page waits for the listing before it sends anything, so a missing or hidden
// listing gets a real 404 status (not a 200 with an error inside).
export const instant = false;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// One database query per request, shared by generateMetadata and the page.
const getListing = cache(async (id: string) => {
  const listing = await db.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      category: true,
      seller: {
        select: {
          id: true,
          name: true,
          image: true,
          city: true,
          createdAt: true,
          _count: { select: { listings: { where: { status: "ACTIVE" } } } },
        },
      },
    },
  });
  return listing && listing.status !== "HIDDEN" ? listing : null;
});

export async function generateMetadata({ params }: PageProps<"/listings/[id]">): Promise<Metadata> {
  const listing = await getListing((await params).id);
  if (!listing) return { title: "الإعلان مش موجود" };
  const price = formatPrice(listing.price.toString());
  const title = `${listing.title} - ${price} - ${listing.city}`;
  const description = listing.description.slice(0, 160);
  const cover = listing.images[0];
  return {
    title,
    description,
    alternates: { canonical: `/listings/${listing.id}` },
    openGraph: {
      type: "website",
      siteName: "سوق",
      locale: "ar",
      url: `${siteUrl}/listings/${listing.id}`,
      title,
      description,
      images: cover
        ? [{ url: publicUrl(cover.key), width: cover.width, height: cover.height, alt: listing.title }]
        : [],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) notFound();

  const dateFmt = new Intl.DateTimeFormat("ar-u-nu-latn", { year: "numeric", month: "long" });
  const url = `${siteUrl}/listings/${listing.id}`;

  return (
    <article className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Gallery
        title={listing.title}
        images={listing.images.map((img) => ({
          src: publicUrl(img.key),
          thumb: publicUrl(img.thumbKey),
          width: img.width,
          height: img.height,
        }))}
      />
      <div className="space-y-4">
        <div className="card space-y-3 p-5">
          {isFeatured(listing.featuredUntil) && (
            <p
              className="bg-gold inline-block rounded-full px-3 py-1 text-xs font-bold text-white"
              data-testid="featured-until"
            >
              مميّز حتى{" "}
              {new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "long" }).format(listing.featuredUntil!)}
            </p>
          )}
          <h1 className="text-2xl font-bold">{listing.title}</h1>
          <p className="text-brand-800 text-3xl font-bold" data-testid="price">
            {formatPrice(listing.price.toString())}
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
            <li className="flex items-center gap-1">
              <MapPin className="h-4 w-4" /> {listing.city}
            </li>
            <li className="flex items-center gap-1">
              <Tag className="h-4 w-4" /> {listing.category.nameAr} -{" "}
              {listing.condition === "NEW" ? "جديد" : "مستعمل"}
            </li>
          </ul>
          <Suspense fallback={<div className="h-10" />}>
            <Actions listingId={listing.id} sellerId={listing.seller.id} />
          </Suspense>
          <ShareButton url={url} title={listing.title} />
        </div>

        <div className="card flex items-center gap-3 p-5" data-testid="seller-card">
          <Avatar
            name={listing.seller.name}
            src={listing.seller.image ? publicUrl(listing.seller.image) : null}
            size={48}
          />
          <div className="text-sm">
            <p className="font-bold">{listing.seller.name}</p>
            <p className="flex items-center gap-1 text-slate-500">
              <CalendarDays className="h-4 w-4" /> عضو من {dateFmt.format(listing.seller.createdAt)}
            </p>
            <p className="text-slate-500">{listing.seller._count.listings} إعلان نشط</p>
          </div>
        </div>
      </div>

      <section className="card p-5 lg:col-span-2">
        <h2 className="mb-2 text-lg font-bold">الوصف</h2>
        <p className="leading-8 whitespace-pre-line text-slate-700">{listing.description}</p>
      </section>
    </article>
  );
}

// Per-user part of the page: favourite, message the seller, or edit for the owner.
async function Actions({ listingId, sellerId }: { listingId: string; sellerId: string }) {
  const session = await getSession();
  const loginHref = `/login?callbackUrl=${encodeURIComponent(`/listings/${listingId}`)}`;
  if (session?.user.id === sellerId) {
    return (
      <div className="flex flex-wrap gap-2">
        <Link href={`/listings/${listingId}/edit`} className="btn-outline">
          تعديل
        </Link>
        <DeleteListingButton listingId={listingId} redirectTo="/me" />
        <FeatureButton listingId={listingId} />
      </div>
    );
  }
  const saved = session ? await isFavourite(session.user.id, listingId) : false;
  return (
    <div className="flex flex-wrap items-start gap-2">
      {session ? (
        <ContactSellerButton listingId={listingId} />
      ) : (
        <Link href={loginHref} className="btn-primary" data-testid="contact-seller">
          <MessageCircle className="h-4 w-4" /> راسل البائع
        </Link>
      )}
      <FavouriteButton listingId={listingId} initial={saved} loginHref={loginHref} />
      {session && (
        <div className="w-full pt-1">
          <ReportButton listingId={listingId} />
        </div>
      )}
    </div>
  );
}
