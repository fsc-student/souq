/* eslint-disable @next/next/no-img-element -- thumbnails are already 400 px WebP files made by sharp */
import Link from "next/link";
import { MapPin } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { ListingCardData } from "@/server/queries";

export function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="card group hover:border-brand-500 overflow-hidden transition"
      data-testid="listing-card"
    >
      <div className="relative aspect-[4/3] bg-slate-100">
        {listing.thumb && (
          <img
            src={listing.thumb.src}
            width={listing.thumb.width}
            height={listing.thumb.height}
            alt={listing.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
        {listing.featured && (
          <span className="bg-gold absolute top-2 right-2 rounded-full px-2 py-0.5 text-xs font-bold text-white shadow">
            مميّز
          </span>
        )}
      </div>
      <div className="space-y-1 p-3">
        <h3 className="group-hover:text-brand-700 line-clamp-1 font-medium">{listing.title}</h3>
        <p className="text-brand-800 font-bold">{formatPrice(listing.price)}</p>
        <p className="flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3 w-3" /> {listing.city}
        </p>
      </div>
    </Link>
  );
}

export function ListingGrid({ listings }: { listings: ListingCardData[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {listings.map((l) => (
        <ListingCard key={l.id} listing={l} />
      ))}
    </div>
  );
}
