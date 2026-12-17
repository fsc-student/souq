/* eslint-disable @next/next/no-img-element -- 400 px WebP thumbnails made by sharp */
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import Link from "next/link";
import { HideListingButton, ResolveReportButton } from "@/components/admin/AdminButtons";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";
import { publicUrl } from "@/server/storage";

export const metadata: Metadata = { title: "البلاغات" };

export default function ReportsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const reports = await db.report.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "desc" },
    include: {
      reporter: { select: { name: true } },
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          status: true,
          seller: { select: { name: true } },
          images: { take: 1, orderBy: { position: "asc" } },
        },
      },
    },
  });
  const fmt = new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">البلاغات المفتوحة ({reports.length})</h1>
      {reports.length === 0 && <p className="card p-6 text-slate-600">ما في بلاغات مفتوحة.</p>}
      <ul className="space-y-3" data-testid="reports">
        {reports.map((r) => (
          <li key={r.id} className="card flex flex-wrap items-center gap-4 p-4">
            {r.listing.images[0] && (
              <img
                src={publicUrl(r.listing.images[0].thumbKey)}
                alt=""
                width={96}
                height={72}
                className="h-18 w-24 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1 text-sm">
              <Link href={`/listings/${r.listing.id}`} className="text-brand-800 font-bold">
                {r.listing.title}
              </Link>
              <p className="text-slate-500">
                {formatPrice(r.listing.price.toString())} - البائع: {r.listing.seller.name}
                {r.listing.status === "HIDDEN" && " - مخفي"}
              </p>
              <p>
                بلّغ: <b>{r.reporter.name}</b> - السبب: {r.reason}
              </p>
              <p className="text-xs text-slate-400">{fmt.format(r.createdAt)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {r.listing.status !== "HIDDEN" && <HideListingButton listingId={r.listing.id} />}
              <ResolveReportButton reportId={r.id} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
