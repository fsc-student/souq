import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/AutoRefresh";
import { PageLoading } from "@/components/PageLoading";
import { formatPrice } from "@/lib/format";
import { db } from "@/server/db";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "حالة الدفع" };

export default function PaymentPage(props: PageProps<"/payments/[paymentId]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Payment {...props} />
    </Suspense>
  );
}

// This page only SHOWS the status from our database. Opening it never marks anything as paid:
// anyone can open a "success" URL. Only the signed webhook confirms a payment.
async function Payment({ params }: PageProps<"/payments/[paymentId]">) {
  const { paymentId } = await params;
  const user = await requireUser(`/payments/${paymentId}`);
  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { listing: { select: { id: true, title: true, featuredUntil: true } } },
  });
  if (!payment || payment.userId !== user.id) notFound();
  const dateFmt = new Intl.DateTimeFormat("ar-u-nu-latn", { dateStyle: "long", timeStyle: "short" });

  return (
    <div
      className="card mx-auto max-w-lg space-y-4 p-6"
      data-testid="payment-status"
      data-status={payment.status}
    >
      <h1 className="text-xl font-bold">تمييز: {payment.listing.title}</h1>
      <p className="text-slate-600">المبلغ: {formatPrice(payment.amount.toString())}</p>
      {payment.status === "PENDING" && (
        <>
          <AutoRefresh />
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-amber-800">
            عم نستنّى تأكيد الدفع من مزوّد الدفع...
          </p>
          {process.env.STRIPE_API_BASE && (
            <p className="text-xs text-slate-500">
              بيئة تجريبية: الدفع عم يحكي مع stripe-mock، وما في صفحة دفع حقيقية. التأكيد بيوصل برسالة webhook
              موقّعة.
            </p>
          )}
        </>
      )}
      {payment.status === "PAID" && (
        <p className="rounded-xl bg-green-50 px-3 py-2 text-green-800">
          انحسب الدفع. الإعلان مميّز
          {payment.listing.featuredUntil && <> حتى {dateFmt.format(payment.listing.featuredUntil)}</>}.
        </p>
      )}
      {payment.status === "FAILED" && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-red-700">ما تمّ الدفع.</p>
      )}
      <Link href={`/listings/${payment.listing.id}`} className="btn-outline">
        رجوع للإعلان
      </Link>
    </div>
  );
}
