import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Login {...props} />
    </Suspense>
  );
}

async function Login({ searchParams }: PageProps<"/login">) {
  const { callbackUrl, error } = await searchParams;
  const safeCallback = typeof callbackUrl === "string" && callbackUrl.startsWith("/") ? callbackUrl : "/";
  return (
    <div className="mx-auto max-w-md">
      <LoginForm
        callbackUrl={safeCallback}
        oidcEnabled={Boolean(process.env.TEST_OIDC_ISSUER)}
        banned={error === "banned"}
      />
    </div>
  );
}
