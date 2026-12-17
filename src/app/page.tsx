import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { PageLoading } from "@/components/PageLoading";
import { ListingGrid } from "@/components/ListingCard";
import { db } from "@/server/db";
import { getFeaturedListings, getLatestListings } from "@/server/queries";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="from-brand-700 to-brand-500 rounded-3xl bg-gradient-to-l p-8 text-white">
        <h1 className="text-3xl font-bold">أهلين بسوق</h1>
        <p className="text-brand-50 mt-2">بيع واشتري كل شي، من الموبايلات للسيارات، بمدينتك.</p>
      </section>
      <Suspense fallback={<PageLoading />}>
        <Featured />
        <Categories />
        <Latest />
      </Suspense>
    </div>
  );
}

async function Categories() {
  await connection(); // data from the database, rendered per request
  const categories = await db.category.findMany({
    orderBy: { nameAr: "asc" },
    include: { _count: { select: { listings: { where: { status: "ACTIVE" } } } } },
  });
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">التصنيفات</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/search?category=${c.slug}`}
            className="card hover:border-brand-500 flex flex-col items-center gap-2 p-5"
          >
            <CategoryIcon name={c.icon} className="text-brand-700 h-8 w-8" />
            <span className="font-medium">{c.nameAr}</span>
            <span className="text-xs text-slate-500">{c._count.listings} إعلان</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

async function Latest() {
  await connection();
  const listings = await getLatestListings(12);
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">أحدث الإعلانات</h2>
      <ListingGrid listings={listings} />
    </section>
  );
}

async function Featured() {
  await connection();
  const listings = await getFeaturedListings(8);
  if (listings.length === 0) return null;
  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">إعلانات مميّزة</h2>
      <ListingGrid listings={listings} />
    </section>
  );
}
