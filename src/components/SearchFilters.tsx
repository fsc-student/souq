"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CITIES } from "@/lib/cities";
import { searchHref } from "@/lib/schemas/search";

type Current = { q: string; category: string; city: string; min: string; max: string; sort: string };

// The filters write to the URL, so a search can be shared and the back button works.
export function SearchFilters({
  categories,
  current,
}: {
  categories: { slug: string; nameAr: string }[];
  current: Current;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function apply(form: HTMLFormElement) {
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    router.push(searchHref({ ...data, page: 1 }));
    setOpen(false);
  }

  const fields = (id: string) => (
    <form
      key={JSON.stringify(current)}
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
      }}
      onChange={(e) => {
        const target = e.target as HTMLElement;
        if (target.tagName === "SELECT") apply(e.currentTarget);
      }}
      className="space-y-4"
      role="search"
    >
      <div>
        <label className="label" htmlFor={`${id}-q`}>
          شو بتدوّروا؟
        </label>
        <input id={`${id}-q`} name="q" defaultValue={current.q} className="input" placeholder="مثلاً: ايفون" />
      </div>
      <div>
        <label className="label" htmlFor={`${id}-category`}>
          التصنيف
        </label>
        <select id={`${id}-category`} name="category" defaultValue={current.category} className="input">
          <option value="">الكل</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nameAr}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor={`${id}-city`}>
          المدينة
        </label>
        <select id={`${id}-city`} name="city" defaultValue={current.city} className="input">
          <option value="">كل المدن</option>
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="label">السعر (USD)</legend>
        <div className="flex gap-2">
          <input
            name="min"
            defaultValue={current.min}
            inputMode="numeric"
            dir="ltr"
            placeholder="من"
            className="input"
            aria-label="أقل سعر"
          />
          <input
            name="max"
            defaultValue={current.max}
            inputMode="numeric"
            dir="ltr"
            placeholder="لـ"
            className="input"
            aria-label="أعلى سعر"
          />
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor={`${id}-sort`}>
          الترتيب
        </label>
        <select id={`${id}-sort`} name="sort" defaultValue={current.sort} className="input">
          <option value="">تلقائي</option>
          <option value="relevance">الأقرب للبحث</option>
          <option value="new">الأحدث</option>
          <option value="price_asc">السعر: من الأقل</option>
          <option value="price_desc">السعر: من الأعلى</option>
        </select>
      </div>
      <button className="btn-primary w-full">طبّق</button>
    </form>
  );

  return (
    <>
      <aside className="card hidden h-fit p-4 lg:block">{fields("side")}</aside>
      <div className="lg:hidden">
        <button type="button" className="btn-outline w-full" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" /> الفلاتر
        </button>
        {open && (
          <div className="fixed inset-0 z-40 flex items-end bg-slate-900/40" onClick={() => setOpen(false)}>
            <div
              className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5"
              role="dialog"
              aria-label="الفلاتر"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-bold">الفلاتر</h2>
                <button type="button" onClick={() => setOpen(false)} aria-label="سكّر">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {fields("sheet")}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
