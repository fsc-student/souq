import "server-only";
import { db } from "./db";
import { notify } from "./notifications";
import { emitTo, rooms } from "./realtime-events";

export class ChatError extends Error {}

/** Opens the conversation for this listing and buyer, or returns the one that already exists. */
export async function startConversation(buyerId: string, listingId: string) {
  const listing = await db.listing.findUnique({
    where: { id: listingId },
    select: { sellerId: true, status: true },
  });
  if (!listing || listing.status === "HIDDEN") throw new ChatError("الإعلان مش موجود");
  if (listing.sellerId === buyerId) throw new ChatError("ما فيكم تراسلوا حالكم");
  // One conversation per listing and buyer: the unique constraint from the database design.
  return db.conversation.upsert({
    where: { listingId_buyerId: { listingId, buyerId } },
    update: {},
    create: { listingId, buyerId, sellerId: listing.sellerId },
  });
}

/** Only the buyer or the seller of a conversation can read or write in it. */
export async function getConversationFor(userId: string, conversationId: string) {
  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      listing: {
        select: { id: true, title: true, price: true, images: { take: 1, orderBy: { position: "asc" } } },
      },
      buyer: { select: { id: true, name: true, image: true } },
      seller: { select: { id: true, name: true, image: true } },
    },
  });
  if (!conversation || (conversation.buyerId !== userId && conversation.sellerId !== userId)) return null;
  return conversation;
}

export async function unreadCounts(userId: string) {
  const rows = await db.message.groupBy({
    by: ["conversationId"],
    where: {
      readAt: null,
      senderId: { not: userId },
      conversation: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    },
    _count: { _all: true },
  });
  return {
    total: rows.reduce((sum, r) => sum + r._count._all, 0),
    byConversation: Object.fromEntries(rows.map((r) => [r.conversationId, r._count._all])) as Record<
      string,
      number
    >,
  };
}

/** Saves the message first, then pushes it to the conversation room and the other user's badge. */
export async function sendMessage(senderId: string, conversationId: string, body: string) {
  const text = body.trim();
  if (text.length === 0 || text.length > 2000) throw new ChatError("الرسالة لازم تكون بين حرف و 2000 حرف");
  const conversation = await getConversationFor(senderId, conversationId);
  if (!conversation) throw new ChatError("المحادثة مش موجودة");

  const [message] = await db.$transaction([
    db.message.create({
      data: { conversationId, senderId, body: text },
      select: { id: true, body: true, senderId: true, createdAt: true, readAt: true },
    }),
    db.conversation.update({ where: { id: conversationId }, data: { lastMessageAt: new Date() } }),
  ]);

  const recipientId = conversation.buyerId === senderId ? conversation.sellerId : conversation.buyerId;
  emitTo(rooms.conversation(conversationId), "message:new", { conversationId, message });
  emitTo(rooms.user(recipientId), "unread", await unreadCounts(recipientId));

  // In-app notification every time; an email at most once per conversation per 15 minutes.
  const sender = conversation.buyerId === senderId ? conversation.buyer : conversation.seller;
  await notify(
    recipientId,
    "message",
    {
      title: `رسالة جديدة من ${sender.name}`,
      body: text.slice(0, 120),
      href: `/messages/${conversationId}`,
    },
    {
      email: {
        template: "message",
        data: {
          senderName: sender.name,
          listingTitle: conversation.listing.title,
          preview: text.slice(0, 300),
          conversationId,
        },
      },
      throttle: { key: `conversation:${conversationId}:${recipientId}`, seconds: 15 * 60 },
    },
  );
  return { message, recipientId, conversation };
}

/** Marks the other person's messages as read and sends the new count to the reader. */
export async function markRead(userId: string, conversationId: string) {
  const conversation = await getConversationFor(userId, conversationId);
  if (!conversation) return;
  const { count } = await db.message.updateMany({
    where: { conversationId, senderId: { not: userId }, readAt: null },
    data: { readAt: new Date() },
  });
  if (count > 0) emitTo(rooms.user(userId), "unread", await unreadCounts(userId));
}

export async function listConversations(userId: string) {
  const conversations = await db.conversation.findMany({
    where: { OR: [{ buyerId: userId }, { sellerId: userId }] },
    orderBy: { lastMessageAt: "desc" },
    include: {
      listing: {
        select: {
          title: true,
          images: { take: 1, orderBy: { position: "asc" }, select: { thumbKey: true } },
        },
      },
      buyer: { select: { id: true, name: true } },
      seller: { select: { id: true, name: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true, createdAt: true } },
    },
  });
  const { byConversation } = await unreadCounts(userId);
  return conversations.map((c) => ({ ...c, unread: byConversation[c.id] ?? 0 }));
}
