import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { BanUserButton, UnbanUserButton } from "@/components/admin/AdminButtons";
import { db } from "@/server/db";

export const metadata: Metadata = { title: "إدارة المستخدمين" };

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      bannedAt: true,
      _count: { select: { listings: true } },
    },
  });
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">المستخدمين ({users.length})</h1>
      <table className="card w-full text-sm" data-testid="users">
        <thead className="text-slate-500">
          <tr className="border-b border-slate-200 text-right">
            <th className="p-3">الاسم</th>
            <th className="p-3">الإيميل</th>
            <th className="p-3">إعلانات</th>
            <th className="p-3">الحالة</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-slate-100" data-email={u.email}>
              <td className="p-3">
                {u.name} {u.role === "ADMIN" && <span className="text-brand-700 text-xs">(أدمن)</span>}
              </td>
              <td className="p-3" dir="ltr">
                {u.email}
              </td>
              <td className="p-3">{u._count.listings}</td>
              <td className="p-3">{u.bannedAt ? <span className="text-red-600">موقوف</span> : "نشط"}</td>
              <td className="p-3">
                {u.role !== "ADMIN" &&
                  (u.bannedAt ? (
                    <UnbanUserButton userId={u.id} />
                  ) : (
                    <BanUserButton userId={u.id} name={u.name} />
                  ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
