"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { toggleFavouriteAction } from "@/server/actions/favourites";

// Optimistic UI (video 159): the heart fills at once, the server confirms in the background,
// and if the request fails the heart goes back with a small message.
export function FavouriteButton({
  listingId,
  initial,
  loginHref,
}: {
  listingId: string;
  initial: boolean;
  loginHref: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [optimistic, setOptimistic] = useOptimistic(saved);
  const [message, setMessage] = useState<string | null>(null);

  function toggle() {
    const next = !optimistic;
    setMessage(null);
    startTransition(async () => {
      setOptimistic(next);
      try {
        const res = await toggleFavouriteAction(listingId, next);
        if (!res.ok) {
          if (res.needsLogin) return router.push(loginHref);
          setMessage(res.error);
          return;
        }
        setSaved(res.favourite);
      } catch {
        setMessage("ما قدرنا نحفظ، جرّبوا مرة تانية");
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={optimistic}
        data-testid="favourite"
        className={`btn-outline ${optimistic ? "border-rose-300 text-rose-600" : ""}`}
      >
        <Heart className={`h-5 w-5 ${optimistic ? "fill-rose-500 text-rose-500" : ""}`} />
        {optimistic ? "محفوظ بالمفضّلة" : "احفظ بالمفضّلة"}
      </button>
      {message && (
        <p role="status" className="text-xs text-red-600">
          {message}
        </p>
      )}
    </div>
  );
}
