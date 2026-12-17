import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingForm } from "@/components/ListingForm";
import { PageLoading } from "@/components/PageLoading";
import { createListingAction } from "@/server/actions/listings";
import { getCategories } from "@/server/queries";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "انشر إعلان" };

export default function NewListingPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewListing />
    </Suspense>
  );
}

async function NewListing() {
  // Protected on the server: without a session this redirects to the log in page.
  await requireUser("/listings/new");
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">انشر إعلان</h1>
      <ListingForm
        categories={categories.map((c) => ({ id: c.id, nameAr: c.nameAr }))}
        action={createListingAction}
        submitLabel="انشر الإعلان"
      />
    </div>
  );
}
