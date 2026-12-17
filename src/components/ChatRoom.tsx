"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { markReadAction, sendMessageAction } from "@/server/actions/messages";

type Message = { id: string; body: string; senderId: string; createdAt: string; readAt: string | null };

const timeFmt = new Intl.DateTimeFormat("ar-u-nu-latn", { hour: "2-digit", minute: "2-digit" });

export function ChatRoom({
  conversationId,
  me,
  initialMessages,
}: {
  conversationId: string;
  me: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [status, setStatus] = useState<"connecting" | "online" | "reconnecting">("connecting");
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const socket = getSocket();
    const join = () =>
      socket.emit("join", conversationId, (res: { ok: boolean }) =>
        setStatus(res.ok ? "online" : "reconnecting"),
      );
    const onMessage = (data: { conversationId: string; message: Message }) => {
      if (data.conversationId !== conversationId) return;
      setMessages((ms) => (ms.some((m) => m.id === data.message.id) ? ms : [...ms, data.message]));
      // The conversation is open, so a message from the other person is read now.
      if (data.message.senderId !== me) void markReadAction(conversationId);
    };
    const onDisconnect = () => setStatus("reconnecting");
    socket.on("connect", join); // also runs again after every reconnect
    socket.on("disconnect", onDisconnect);
    socket.on("message:new", onMessage);
    if (socket.connected) join();
    void markReadAction(conversationId);
    return () => {
      socket.emit("leave", conversationId);
      socket.off("connect", join);
      socket.off("disconnect", onDisconnect);
      socket.off("message:new", onMessage);
    };
  }, [conversationId, me]);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    setError(null);
    const res = await sendMessageAction(conversationId, body);
    if (!res.ok) {
      setError(res.error);
      setText(body);
      return;
    }
    setMessages((ms) => (ms.some((m) => m.id === res.message.id) ? ms : [...ms, res.message]));
  }

  return (
    <div className="card flex h-[60vh] flex-col">
      {status === "reconnecting" && (
        <p className="bg-amber-50 px-4 py-1 text-center text-xs text-amber-800" role="status">
          عم يعيد الاتصال...
        </p>
      )}
      <ol ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-4" data-testid="messages">
        {messages.map((m) => {
          const mine = m.senderId === me;
          return (
            <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-900"}`}
              >
                <p className="whitespace-pre-line">{m.body}</p>
                <p className={`mt-1 text-[10px] ${mine ? "text-brand-100" : "text-slate-500"}`}>
                  {timeFmt.format(new Date(m.createdAt))}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
      {error && <p className="px-4 text-xs text-red-600">{error}</p>}
      <form onSubmit={onSubmit} className="flex gap-2 border-t border-slate-200 p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input"
          placeholder="اكتبوا رسالة..."
          maxLength={2000}
          aria-label="الرسالة"
        />
        <button className="btn-primary" aria-label="إرسال">
          <Send className="h-4 w-4 -scale-x-100" />
        </button>
      </form>
    </div>
  );
}
