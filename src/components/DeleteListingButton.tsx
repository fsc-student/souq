"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteListingAction } from "@/server/actions/listings";

// The confirmation lives inside the page (no browser dialog), so a delete never happens by mistake.
export function DeleteListingButton({ listingId, redirectTo }: { listingId: string; redirectTo?: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <button type="button" className="btn-outline text-red-600" onClick={() => setConfirming(true)}>
        <Trash2 className="h-4 w-4" /> حذف
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl bg-red-50 p-2 text-sm" role="group">
      <span className="text-red-800">متأكدين؟ الإعلان وصوره رح ينحذفوا.</span>
      <button
        type="button"
        className="btn-danger"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await deleteListingAction(listingId);
            if (res.error) return setError(res.error);
            if (redirectTo) router.push(redirectTo);
            router.refresh();
          })
        }
      >
        {pending ? "عم نحذف..." : "إي، احذفوه"}
      </button>
      <button type="button" className="btn-outline" onClick={() => setConfirming(false)}>
        لأ
      </button>
      {error && <span className="text-red-700">{error}</span>}
    </div>
  );
}
