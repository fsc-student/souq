import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "سجل الإدارة" };

const ACTIONS: Record<string, string> = {
  HIDE_LISTING: "إخفاء إعلان",
  RESTORE_LISTING: "إرجاع إعلان",
  BAN_USER: "حظر مستخدم",
  UNBAN_USER: "إلغاء حظر",
  RESOLVE_REPORT: "تجاهل بلاغ",
};

export default function AdminLogPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const rows = await db.adminLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { admin: { select: { name: true } } },
  });
  const fmt = new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">سجل الإدارة</h1>
      <table className="card w-full text-sm" data-testid="admin-log">
        <thead className="text-slate-500">
          <tr className="border-b border-slate-200 text-right">
            <th className="p-3">الوقت</th>
            <th className="p-3">الأدمن</th>
            <th className="p-3">العملية</th>
            <th className="p-3">الهدف</th>
            <th className="p-3">السبب</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-slate-100">
              <td className="p-3">{fmt.format(r.createdAt)}</td>
              <td className="p-3">{r.admin.name}</td>
              <td className="p-3">{ACTIONS[r.action] ?? r.action}</td>
              <td className="p-3" dir="ltr">
                {r.targetType}:{r.targetId}
              </td>
              <td className="p-3">{r.reason ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
