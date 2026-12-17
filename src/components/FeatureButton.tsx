"use client";

import { Sparkles } from "lucide-react";
import { useState, useTransition } from "react";
import { FEATURE_DAYS, FEATURE_PRICE_USD } from "@/lib/featured";
import { featureListingAction } from "@/server/actions/payments";

export function FeatureButton({ listingId }: { listingId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-1">
      <button
        type="button"
        className="btn bg-gold text-white hover:bg-amber-600"
        disabled={pending}
        data-testid="feature-listing"
        onClick={() =>
          startTransition(async () => {
            const res = await featureListingAction(listingId);
            if (res?.error) setError(res.error);
          })
        }
      >
        <Sparkles className="h-4 w-4" />
        {pending ? "لحظة..." : `ميّز إعلانك (${FEATURE_PRICE_USD} $ لـ ${FEATURE_DAYS} أيام)`}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
