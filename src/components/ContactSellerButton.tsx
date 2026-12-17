"use client";

import { MessageCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { startConversationAction } from "@/server/actions/messages";

export function ContactSellerButton({ listingId }: { listingId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        className="btn-primary"
        disabled={pending}
        data-testid="contact-seller"
        onClick={() =>
          startTransition(async () => {
            const res = await startConversationAction(listingId);
            if (res?.error) setError(res.error);
          })
        }
      >
        <MessageCircle className="h-4 w-4" /> {pending ? "لحظة..." : "راسل البائع"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </>
  );
}
