"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

export function LoginForm({
  callbackUrl,
  oidcEnabled,
  banned,
}: {
  callbackUrl: string;
  oidcEnabled: boolean;
  banned: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(banned ? "الحساب موقوف. تواصلوا مع إدارة سوق." : null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setPending(false);
    if (error) return setError(authErrorMessage(error.code));
    router.push(callbackUrl);
    router.refresh();
  }

  async function signInWithTestGoogle() {
    await authClient.signIn.social({ provider: "test-oidc", callbackURL: callbackUrl });
  }

  return (
    <div className="card space-y-5 p-6">
      <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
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
            className="input"
            autoComplete="current-password"
          />
        </div>
        <button className="btn-primary w-full" disabled={pending}>
          {pending ? "لحظة..." : "دخول"}
        </button>
      </form>
      {oidcEnabled && (
        <>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200" />
            أو
            <span className="h-px flex-1 bg-slate-200" />
          </div>
          <button type="button" onClick={signInWithTestGoogle} className="btn-outline w-full">
            الدخول بحساب <bdi>Google (تجريبي)</bdi>
          </button>
          <p className="text-center text-xs text-slate-500">مزوّد تجريبي محلي بيشتغل متل Google</p>
        </>
      )}
      <p className="text-center text-sm text-slate-600">
        ما عندكم حساب؟{" "}
        <Link
          className="text-brand-700 font-medium"
          href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
        >
          سجّلوا هون
        </Link>
      </p>
    </div>
  );
}
