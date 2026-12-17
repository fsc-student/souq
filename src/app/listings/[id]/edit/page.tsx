import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ListingForm } from "@/components/ListingForm";
import { PageLoading } from "@/components/PageLoading";
import { updateListingAction } from "@/server/actions/listings";
import { ForbiddenError, getOwnListing, NotFoundError } from "@/server/listings";
import { getCategories } from "@/server/queries";
import { requireUser } from "@/server/session";
import { publicUrl } from "@/server/storage";

export const metadata: Metadata = { title: "تعديل الإعلان" };

export default function EditListingPage(props: PageProps<"/listings/[id]/edit">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditListing {...props} />
    </Suspense>
  );
}

async function EditListing({ params }: PageProps<"/listings/[id]/edit">) {
  const { id } = await params;
  const user = await requireUser(`/listings/${id}/edit`);
  let listing;
  try {
    listing = await getOwnListing(user, id);
  } catch (e) {
    if (e instanceof NotFoundError) notFound();
    if (e instanceof ForbiddenError) {
      return (
        <div className="card p-6" role="alert">
          <h1 className="text-xl font-bold text-red-700">ما إلكم صلاحية</h1>
          <p className="mt-2 text-slate-600">بس صاحب الإعلان بيقدر يعدّله.</p>
        </div>
      );
    }
    throw e;
  }
  const categories = await getCategories();
  const images = [...listing.images].sort((a, b) => a.position - b.position);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-bold">تعديل الإعلان</h1>
      <ListingForm
        categories={categories.map((c) => ({ id: c.id, nameAr: c.nameAr }))}
        action={updateListingAction}
        listingId={listing.id}
        submitLabel="حفظ التعديلات"
        initial={{
          title: listing.title,
          description: listing.description,
          price: listing.price.toString(),
          city: listing.city,
          categoryId: listing.categoryId,
          condition: listing.condition,
          images: images.map((img) => ({ id: img.id, src: publicUrl(img.thumbKey) })),
        }}
      />
    </div>
  );
}
