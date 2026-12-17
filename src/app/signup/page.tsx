import { Suspense } from "react";
import { PageLoading } from "@/components/PageLoading";
import type { Metadata } from "next";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "حساب جديد" };

export default function SignupPage(props: PageProps<"/signup">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Signup {...props} />
    </Suspense>
  );
}

async function Signup({ searchParams }: PageProps<"/signup">) {
  const { callbackUrl } = await searchParams;
  const safeCallback = typeof callbackUrl === "string" && callbackUrl.startsWith("/") ? callbackUrl : "/";
  return (
    <div className="mx-auto max-w-md">
      <SignupForm callbackUrl={safeCallback} />
    </div>
  );
}
