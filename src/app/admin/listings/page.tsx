import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import Link from "next/link";
import { HideListingButton, RestoreListingButton } from "@/components/admin/AdminButtons";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "إدارة الإعلانات" };

export default function AdminListingsPage(props: PageProps<"/admin/listings">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content {...props} />
    </Suspense>
  );
}

async function Content({ searchParams }: PageProps<"/admin/listings">) {
  const { status } = await searchParams;
  const filter = status === "HIDDEN" || status === "SOLD" ? status : status === "all" ? undefined : "ACTIVE";
  const listings = await db.listing.findMany({
    where: filter ? { status: filter } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { seller: { select: { name: true } } },
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">الإعلانات</h1>
        <nav className="flex gap-2 text-sm">
          {[
            ["ACTIVE", "نشطة"],
            ["HIDDEN", "مخفية"],
            ["all", "الكل"],
          ].map(([v, l]) => (
            <Link key={v} href={`/admin/listings?status=${v}`} className="btn-outline">
              {l}
            </Link>
          ))}
        </nav>
      </div>
      <table className="card w-full text-sm">
        <thead className="text-slate-500">
          <tr className="border-b border-slate-200 text-right">
            <th className="p-3">الإعلان</th>
            <th className="p-3">البائع</th>
            <th className="p-3">السعر</th>
            <th className="p-3">الحالة</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody>
          {listings.map((l) => (
            <tr key={l.id} className="border-b border-slate-100">
              <td className="p-3">
                <Link href={`/listings/${l.id}`} className="text-brand-800">
                  {l.title}
                </Link>
              </td>
              <td className="p-3">{l.seller.name}</td>
              <td className="p-3">{formatPrice(l.price.toString())}</td>
              <td className="p-3">{{ ACTIVE: "نشط", SOLD: "مباع", HIDDEN: "مخفي" }[l.status]}</td>
              <td className="p-3">
                {l.status === "HIDDEN" ? (
                  <RestoreListingButton listingId={l.id} />
                ) : (
                  <HideListingButton listingId={l.id} />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
