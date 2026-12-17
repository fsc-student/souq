import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { BarChart } from "@/components/admin/BarChart";
import { formatPrice } from "@/lib/format";
import { getStats } from "@/server/admin";

export const metadata: Metadata = { title: "لوحة الإدارة" };

export default function AdminStatsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const stats = await getStats();
  const short = (day: string) => day.slice(5).replace("-", "/");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">الأرقام</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" data-testid="totals">
        {[
          ["المستخدمين", stats.users],
          ["الإعلانات النشطة", stats.listings],
          ["بلاغات مفتوحة", stats.open_reports],
          ["مجموع المدفوعات", `${formatPrice(stats.paymentsTotal)} (${stats.paymentsCount})`],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <BarChart
        label="مستخدمين جداد كل يوم (آخر 14 يوم)"
        data={stats.usersPerDay.map((d) => ({ label: short(d.day), value: d.count }))}
      />
      <BarChart
        label="إعلانات جديدة كل يوم (آخر 14 يوم)"
        color="#7c3aed"
        data={stats.listingsPerDay.map((d) => ({ label: short(d.day), value: d.count }))}
      />
      <BarChart
        label="الإعلانات النشطة حسب التصنيف"
        color="#f59e0b"
        data={stats.perCategory.map((c) => ({ label: c.name, value: c.count }))}
      />
    </div>
  );
}
