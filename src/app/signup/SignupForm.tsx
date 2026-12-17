"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { CITIES } from "@/lib/cities";

export function SignupForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    // Note: there is no "role" field. Even if someone sends one, the server ignores it.
    const { error } = await authClient.signUp.email({
      name: String(form.get("name")),
      email: String(form.get("email")),
      password: String(form.get("password")),
      city: String(form.get("city")) || undefined,
    });
    setPending(false);
    if (error) return setError(authErrorMessage(error.code));
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="card space-y-5 p-6">
      <h1 className="text-2xl font-bold">حساب جديد</h1>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="name">
            الاسم
          </label>
          <input id="name" name="name" required minLength={2} maxLength={50} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="email">
            الإيميل
          </label>
          <input
            id="email"
            name="email"
            type="email"
            dir="ltr"
            required
            className="input"
            autoComplete="email"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            كلمة السر
          </label>
          <input
            id="password"
            name="password"
            type="password"
            dir="ltr"
            required
            minLength={8}
            className="input"
            autoComplete="new-password"
          />
          <p className="mt-1 text-xs text-slate-500">8 أحرف على الأقل</p>
        </div>
        <div>
          <label className="label" htmlFor="city">
            المدينة
          </label>
          <select id="city" name="city" className="input" defaultValue="">
            <option value="">اختاروا مدينة</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <button className="btn-primary w-full" disabled={pending}>
          {pending ? "لحظة..." : "إنشاء الحساب"}
        </button>
      </form>
      <p className="text-center text-sm text-slate-600">
        عندكم حساب؟{" "}
        <Link
          className="text-brand-700 font-medium"
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        >
          سجّلوا الدخول
        </Link>
      </p>
    </div>
  );
}
