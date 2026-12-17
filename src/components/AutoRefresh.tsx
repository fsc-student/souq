"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Refreshes the Server Component every few seconds (used while a payment is pending).
export function AutoRefresh({ seconds = 3 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(id);
  }, [router, seconds]);
  return null;
}
