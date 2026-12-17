import Link from "next/link";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { requireAdminPage } from "@/server/admin";

const links = [
  { href: "/admin", label: "الأرقام" },
  { href: "/admin/reports", label: "البلاغات" },
  { href: "/admin/listings", label: "الإعلانات" },
  { href: "/admin/users", label: "المستخدمين" },
  { href: "/admin/log", label: "سجل الإدارة" },
] as const;

// The whole /admin section is for ADMIN only, checked on the server.
// Everyone else gets a 404, as if the page did not exist. Each action checks again.
// The check runs before anything is sent, so non-admins get a real 404 status.
export const instant = false;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdminPage();
  return (
    <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
      <nav className="card h-fit p-3" aria-label="الإدارة">
        <p className="px-2 pb-2 text-xs text-slate-500">لوحة الإدارة - {admin.name}</p>
        <ul className="space-y-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block rounded-lg px-2 py-1.5 text-sm hover:bg-slate-100">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <Suspense fallback={<PageLoading />}>{children}</Suspense>
      </div>
    </div>
  );
}
