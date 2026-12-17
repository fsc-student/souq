/* eslint-disable @next/next/no-img-element -- 400 px WebP thumbnails made by sharp */
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import { listConversations } from "@/server/messages";
import { requireUser } from "@/server/session";
import { publicUrl } from "@/server/storage";

export const metadata: Metadata = { title: "الرسائل" };

export default function MessagesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Messages />
    </Suspense>
  );
}

async function Messages() {
  const user = await requireUser("/messages");
  const conversations = await listConversations(user.id);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">الرسائل</h1>
      {conversations.length === 0 ? (
        <p className="card p-6 text-slate-600">ما في محادثات لسا. كبسوا &quot;راسل البائع&quot; بأي إعلان.</p>
      ) : (
        <ul className="card divide-y divide-slate-100" data-testid="conversations">
          {conversations.map((c) => {
            const other = c.buyerId === user.id ? c.seller : c.buyer;
            const last = c.messages[0];
            const thumb = c.listing.images[0];
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-slate-50">
                  {thumb && (
                    <img
                      src={publicUrl(thumb.thumbKey)}
                      alt=""
                      width={64}
                      height={48}
                      className="h-12 w-16 rounded-lg object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={c.unread ? "font-bold" : "font-medium"}>
                      {other.name} - <span className="text-slate-500">{c.listing.title}</span>
                    </p>
                    <p className="truncate text-sm text-slate-500">{last?.body ?? "ما في رسائل لسا"}</p>
                  </div>
                  {c.unread > 0 && (
                    <span className="rounded-full bg-red-600 px-2 text-xs leading-5 font-bold text-white">
                      {c.unread}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
