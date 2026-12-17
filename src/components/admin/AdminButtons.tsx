"use client";

import { useState, useTransition } from "react";
import {
  banUserAction,
  hideListingAction,
  resolveReportAction,
  restoreListingAction,
  unbanUserAction,
} from "@/server/actions/admin";

function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ error?: string }>) =>
    start(async () => {
      const res = await fn();
      setError(res.error ?? null);
    });
  return { pending, error, run };
}

/** Hide with a reason (asked inside the page, no browser dialog). */
export function HideListingButton({ listingId }: { listingId: string }) {
  const { pending, error, run } = useAction();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (!open)
    return (
      <button type="button" className="btn-outline text-red-600" onClick={() => setOpen(true)}>
        إخفاء
      </button>
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        className="input w-48"
        placeholder="السبب"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        aria-label="سبب الإخفاء"
      />
      <button
        type="button"
        className="btn-danger"
        disabled={pending}
        onClick={() => run(() => hideListingAction(listingId, reason))}
      >
        تأكيد الإخفاء
      </button>
      <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
        إلغاء
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

export function RestoreListingButton({ listingId }: { listingId: string }) {
  const { pending, error, run } = useAction();
  return (
    <>
      <button
        type="button"
        className="btn-outline"
        disabled={pending}
        onClick={() => run(() => restoreListingAction(listingId))}
      >
        إرجاع
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </>
  );
}

export function ResolveReportButton({ reportId }: { reportId: string }) {
  const { pending, run } = useAction();
  return (
    <button
      type="button"
      className="btn-outline"
      disabled={pending}
      onClick={() => run(() => resolveReportAction(reportId))}
    >
      تجاهل البلاغ
    </button>
  );
}

/** Ban with a confirmation step and a reason. */
export function BanUserButton({ userId, name }: { userId: string; name: string }) {
  const { pending, error, run } = useAction();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  if (!open)
    return (
      <button type="button" className="btn-outline text-red-600" onClick={() => setOpen(true)}>
        حظر
      </button>
    );
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-2 text-sm">
      <span>حظر {name}؟ كل جلساته رح تنتهي وإعلاناته تنخبّى.</span>
      <input
        className="input w-40"
        placeholder="السبب"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        aria-label="سبب الحظر"
      />
      <button
        type="button"
        className="btn-danger"
        disabled={pending}
        onClick={() => run(() => banUserAction(userId, reason))}
      >
        تأكيد الحظر
      </button>
      <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
        إلغاء
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

export function UnbanUserButton({ userId }: { userId: string }) {
  const { pending, run } = useAction();
  return (
    <button
      type="button"
      className="btn-outline"
      disabled={pending}
      onClick={() => run(() => unbanUserAction(userId))}
    >
      إلغاء الحظر
    </button>
  );
}
