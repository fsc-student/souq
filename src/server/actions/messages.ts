"use server";

import { redirect } from "next/navigation";
import { ChatError, markRead, sendMessage, startConversation } from "../messages";
import { requireUser } from "../session";

export async function startConversationAction(listingId: string) {
  const user = await requireUser(`/listings/${listingId}`);
  let conversationId: string;
  try {
    conversationId = (await startConversation(user.id, listingId)).id;
  } catch (e) {
    if (e instanceof ChatError) return { error: e.message };
    throw e;
  }
  redirect(`/messages/${conversationId}`);
}

export async function sendMessageAction(conversationId: string, body: string) {
  const user = await requireUser(`/messages/${conversationId}`);
  try {
    const started = performance.now();
    const { message } = await sendMessage(user.id, conversationId, body);
    // The email is only queued here, so sending stays fast even if the mail server is slow.
    console.log(
      `[messages] sent in ${Math.round(performance.now() - started)} ms (email queued, not sent here)`,
    );
    return {
      ok: true as const,
      message: { ...message, createdAt: message.createdAt.toISOString(), readAt: null },
    };
  } catch (e) {
    if (e instanceof ChatError) return { ok: false as const, error: e.message };
    throw e;
  }
}

export async function markReadAction(conversationId: string) {
  const user = await requireUser(`/messages/${conversationId}`);
  await markRead(user.id, conversationId);
}
