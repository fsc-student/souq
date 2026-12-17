"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

// The number of unread messages, updated live by the realtime service.
export function UnreadBadge({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  useEffect(() => {
    const socket = getSocket();
    const onUnread = (data: { total: number }) => setCount(data.total);
    socket.on("unread", onUnread);
    return () => {
      socket.off("unread", onUnread);
    };
  }, []);
  return (
    <Link
      href="/messages"
      className="relative rounded-xl p-2 hover:bg-slate-100"
      title="الرسائل"
      data-testid="unread-badge"
    >
      <MessageCircle className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -top-1 -left-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs leading-5 font-bold text-white">
          {count}
        </span>
      )}
      <span className="sr-only">{count} رسالة غير مقروءة</span>
    </Link>
  );
}
