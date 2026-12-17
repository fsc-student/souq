"use client";

import { Flag } from "lucide-react";
import { useState, useTransition } from "react";
import { reportListingAction } from "@/server/actions/admin";

const REASONS = ["احتيال", "إعلان مزعج أو مكرّر", "منتج ممنوع", "معلومات غلط"];

export function ReportButton({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (message)
    return (
      <p className="text-sm text-green-700" role="status">
        {message}
      </p>
    );
  if (!open) {
    return (
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-red-600"
        onClick={() => setOpen(true)}
      >
        <Flag className="h-4 w-4" /> بلّغ عن الإعلان
      </button>
    );
  }
  return (
    <form
      className="space-y-2 rounded-xl bg-slate-50 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const res = await reportListingAction(listingId, reason);
          setMessage(res.ok ? "شكراً، وصل البلاغ للإدارة." : (res.error ?? "صار خطأ"));
        });
      }}
    >
      <label className="label" htmlFor="report-reason">
        سبب البلاغ
      </label>
      <select id="report-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
        {REASONS.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button className="btn-danger" disabled={pending}>
          إرسال البلاغ
        </button>
        <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
          إلغاء
        </button>
      </div>
    </form>
  );
}
