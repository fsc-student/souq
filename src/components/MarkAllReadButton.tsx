"use client";

import { CheckCheck } from "lucide-react";
import { useTransition } from "react";
import { markAllNotificationsRead } from "@/server/actions/notifications";

export function MarkAllReadButton() {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="btn-outline"
      disabled={pending}
      onClick={() => startTransition(() => markAllNotificationsRead())}
    >
      <CheckCheck className="h-4 w-4" /> تحديد الكل كمقروء
    </button>
  );
}
