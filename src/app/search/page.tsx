import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListingGrid } from "@/components/ListingCard";
import { PageLoading } from "@/components/PageLoading";
import { SearchFilters } from "@/components/SearchFilters";
import { parseSearchParams, searchHref } from "@/lib/schemas/search";
import { getCategories } from "@/server/queries";
import { searchListings } from "@/server/search";

export const metadata: Metadata = { title: "البحث" };

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Search {...props} />
    </Suspense>
  );
}

async function Search({ searchParams }: PageProps<"/search">) {
  const params = parseSearchParams(await searchParams);
  const [result, categories] = await Promise.all([searchListings(params), getCategories()]);
  const linkFor = (page: number) => searchHref({ ...params, page });

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <SearchFilters
        categories={categories.map((c) => ({ slug: c.slug, nameAr: c.nameAr }))}
        current={{
          q: params.q ?? "",
          category: params.category ?? "",
          city: params.city ?? "",
          min: params.min?.toString() ?? "",
          max: params.max?.toString() ?? "",
          sort: params.sort ?? "",
        }}
      />
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-xl font-bold">
            {params.q ? (
              <>
                نتائج البحث عن <q>{params.q}</q>
              </>
            ) : (
              "كل الإعلانات"
            )}
          </h1>
          <p className="text-sm text-slate-500" data-testid="result-count">
            {result.total} إعلان
          </p>
        </div>
        {result.mode === "similar" && result.total > 0 && (
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
            ما لقينا نفس الكلمة، وهي نتائج قريبة منها.
          </p>
        )}
        {result.total === 0 ? (
          <p className="card p-6 text-slate-600">ما في إعلانات بهالبحث. جرّبوا كلمة تانية أو شيلوا فلتر.</p>
        ) : (
          <ListingGrid listings={result.listings} />
        )}
        {result.pages > 1 && (
          <nav className="flex items-center justify-center gap-2" aria-label="الصفحات">
            {result.page > 1 && (
              <Link className="btn-outline" href={linkFor(result.page - 1)}>
                السابقة
              </Link>
            )}
            <span className="text-sm text-slate-600">
              صفحة {result.page} من {result.pages}
            </span>
            {result.page < result.pages && (
              <Link className="btn-outline" href={linkFor(result.page + 1)}>
                التالية
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
