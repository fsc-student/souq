"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

// The bell counts unread notifications; the realtime service pushes every new one.
export function NotificationBell({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);
  useEffect(() => {
    const socket = getSocket();
    const onNotification = (data: { unread: number }) => setCount(data.unread);
    socket.on("notification", onNotification);
    return () => {
      socket.off("notification", onNotification);
    };
  }, []);
  return (
    <Link
      href="/notifications"
      className="relative rounded-xl p-2 hover:bg-slate-100"
      title="الإشعارات"
      data-testid="bell"
    >
      <Bell className="h-5 w-5" />
      {count > 0 && (
        <span className="absolute -top-1 -left-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-xs leading-5 font-bold text-white">
          {count}
        </span>
      )}
      <span className="sr-only">{count} إشعار غير مقروء</span>
    </Link>
  );
}
