"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";

// On phones: the device share menu (Web Share API). Elsewhere: copy the link.
export function ShareButton({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // the user closed the share menu: nothing to do
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={share} className="btn-outline">
        {copied ? <Check className="h-4 w-4 text-green-600" /> : <Share2 className="h-4 w-4" />}
        {copied ? "انتسخ الرابط" : "مشاركة"}
      </button>
      <a
        className="btn-outline"
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        واتساب
      </a>
    </div>
  );
}
