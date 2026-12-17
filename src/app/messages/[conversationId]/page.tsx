import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChatRoom } from "@/components/ChatRoom";
import { PageLoading } from "@/components/PageLoading";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";
import { getConversationFor } from "@/server/messages";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "محادثة" };

export default function ConversationPage(props: PageProps<"/messages/[conversationId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Conversation {...props} />
    </Suspense>
  );
}

async function Conversation({ params }: PageProps<"/messages/[conversationId]">) {
  const { conversationId } = await params;
  const user = await requireUser(`/messages/${conversationId}`);
  // Only the buyer or the seller can open it; anyone else gets a 404.
  const conversation = await getConversationFor(user.id, conversationId);
  if (!conversation) notFound();
  const messages = await db.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: 200,
    select: { id: true, body: true, senderId: true, createdAt: true, readAt: true },
  });
  const other = conversation.buyerId === user.id ? conversation.seller : conversation.buyer;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{other.name}</h1>
          <Link href={`/listings/${conversation.listing.id}`} className="text-brand-700 text-sm">
            {conversation.listing.title} - {formatPrice(conversation.listing.price.toString())}
          </Link>
        </div>
        <Link href="/messages" className="btn-outline">
          كل الرسائل
        </Link>
      </div>
      <ChatRoom
        conversationId={conversationId}
        me={user.id}
        initialMessages={messages.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
          readAt: m.readAt?.toISOString() ?? null,
        }))}
      />
    </div>
  );
}
