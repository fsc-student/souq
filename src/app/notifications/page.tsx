import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MarkAllReadButton } from "@/components/MarkAllReadButton";
import { PageLoading } from "@/components/PageLoading";
import { db } from "@/server/db";
import type { NotificationData } from "@/server/notifications";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "الإشعارات" };

export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Notifications />
    </Suspense>
  );
}

async function Notifications() {
  const user = await requireUser("/notifications");
  const notifications = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const unread = notifications.filter((n) => !n.readAt).length;
  const fmt = new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">الإشعارات</h1>
        {unread > 0 && <MarkAllReadButton />}
      </div>
      {notifications.length === 0 ? (
        <p className="card p-6 text-slate-600">ما في إشعارات لسا.</p>
      ) : (
        <ul className="card divide-y divide-slate-100" data-testid="notifications">
          {notifications.map((n) => {
            const data = n.data as NotificationData;
            const content = (
              <div className="flex items-start gap-3 p-4">
                {!n.readAt && (
                  <span className="bg-brand-600 mt-2 h-2 w-2 shrink-0 rounded-full" aria-label="غير مقروء" />
                )}
                <div className="min-w-0 flex-1">
                  <p className={n.readAt ? "text-slate-700" : "font-bold"}>{data.title}</p>
                  {data.body && <p className="truncate text-sm text-slate-500">{data.body}</p>}
                  <p className="text-xs text-slate-400">{fmt.format(n.createdAt)}</p>
                </div>
              </div>
            );
            return (
              <li key={n.id} data-unread={!n.readAt}>
                {data.href ? (
                  <Link href={data.href} className="block hover:bg-slate-50">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
