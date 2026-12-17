"use client";

/* eslint-disable @next/next/no-img-element -- previews of local files and already-resized WebP thumbnails */
import { ImagePlus, Star, X } from "lucide-react";
import { useActionState, useRef, useState } from "react";
import { z } from "zod";
import { CITIES } from "@/lib/cities";
import { IMAGE_TYPES, MAX_IMAGES, listingSchema, presignSchema } from "@/lib/schemas/listing";
import type { ListingFormState } from "@/server/actions/listings";

type Category = { id: string; nameAr: string };
type Photo =
  | { kind: "existing"; id: string; src: string }
  | { kind: "upload"; localId: string; src: string; progress: number; key?: string; error?: string };

export type ListingFormValues = {
  title: string;
  description: string;
  price: string;
  city: string;
  categoryId: string;
  condition: "NEW" | "USED" | "";
  images: { id: string; src: string }[];
};

const empty: ListingFormValues = {
  title: "",
  description: "",
  price: "",
  city: "",
  categoryId: "",
  condition: "",
  images: [],
};

/** Uploads one file straight to storage with a presigned URL, reporting progress. */
async function uploadFile(file: File, onProgress: (p: number) => void): Promise<string> {
  const check = presignSchema.safeParse({ contentType: file.type, size: file.size });
  if (!check.success) throw new Error(check.error.issues[0]?.message);
  const res = await fetch("/api/uploads/presign", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contentType: file.type, size: file.size }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "ما قدرنا نرفع الصورة");
  // fetch() cannot report upload progress, XMLHttpRequest can.
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", body.url);
    xhr.setRequestHeader("content-type", file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`رفع الصورة فشل (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("رفع الصورة فشل"));
    xhr.send(file);
  });
  onProgress(100);
  return body.key as string;
}

export function ListingForm({
  categories,
  action,
  initial = empty,
  listingId,
  submitLabel,
}: {
  categories: Category[];
  action: (prev: ListingFormState, data: FormData) => Promise<ListingFormState>;
  initial?: ListingFormValues;
  listingId?: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [photos, setPhotos] = useState<Photo[]>(
    initial.images.map((i) => ({ kind: "existing", id: i.id, src: i.src })),
  );
  const [clientErrors, setClientErrors] = useState<Partial<Record<string, string[]>>>({});
  const dragIndex = useRef<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const uploading = photos.some((p) => p.kind === "upload" && !p.key && !p.error);
  const errors = { ...state.fieldErrors, ...clientErrors };

  function addFiles(files: FileList | null) {
    if (!files) return;
    const room = MAX_IMAGES - photos.length;
    for (const file of Array.from(files).slice(0, room)) {
      const localId = crypto.randomUUID();
      setPhotos((ps) => [...ps, { kind: "upload", localId, src: URL.createObjectURL(file), progress: 0 }]);
      const update = (patch: Partial<Photo>) =>
        setPhotos((ps) =>
          ps.map((p) => (p.kind === "upload" && p.localId === localId ? ({ ...p, ...patch } as Photo) : p)),
        );
      uploadFile(file, (progress) => update({ progress }))
        .then((key) => update({ key }))
        .catch((e: Error) => update({ error: e.message }));
    }
    if (fileInput.current) fileInput.current.value = "";
  }

  function move(from: number, to: number) {
    setPhotos((ps) => {
      const next = [...ps];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get("title"),
      description: form.get("description"),
      price: form.get("price"),
      city: form.get("city"),
      categoryId: form.get("categoryId"),
      condition: form.get("condition"),
      images: photos.flatMap((p): ({ id: string } | { key: string })[] =>
        p.kind === "existing" ? [{ id: p.id }] : p.key ? [{ key: p.key }] : [],
      ),
    };
    // Same schema as the server, so mistakes show at once.
    const parsed = listingSchema.safeParse(payload);
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setClientErrors({});
    (e.currentTarget.elements.namedItem("payload") as HTMLInputElement).value = JSON.stringify(payload);
  }

  const fieldError = (name: string) =>
    errors[name]?.[0] ? <p className="mt-1 text-xs text-red-600">{errors[name]![0]}</p> : null;

  return (
    <form action={formAction} onSubmit={onSubmit} className="card space-y-5 p-6" noValidate>
      <input type="hidden" name="payload" />
      {listingId && <input type="hidden" name="listingId" value={listingId} />}
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label className="label" htmlFor="title">
          العنوان
        </label>
        <input id="title" name="title" defaultValue={initial.title} className="input" maxLength={80} />
        {fieldError("title")}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="price">
            السعر (USD)
          </label>
          <input
            id="price"
            name="price"
            inputMode="decimal"
            dir="ltr"
            defaultValue={initial.price}
            className="input"
          />
          {fieldError("price")}
        </div>
        <div>
          <label className="label" htmlFor="city">
            المدينة
          </label>
          <select id="city" name="city" defaultValue={initial.city} className="input">
            <option value="">اختاروا مدينة</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          {fieldError("city")}
        </div>
        <div>
          <label className="label" htmlFor="categoryId">
            التصنيف
          </label>
          <select id="categoryId" name="categoryId" defaultValue={initial.categoryId} className="input">
            <option value="">اختاروا تصنيف</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameAr}
              </option>
            ))}
          </select>
          {fieldError("categoryId")}
        </div>
        <div>
          <span className="label">الحالة</span>
          <div className="flex gap-4 pt-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="condition" value="NEW" defaultChecked={initial.condition === "NEW"} />
              جديد
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="condition"
                value="USED"
                defaultChecked={initial.condition === "USED"}
              />
              مستعمل
            </label>
          </div>
          {fieldError("condition")}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="description">
          الوصف
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={initial.description}
          className="input"
          maxLength={2000}
        />
        {fieldError("description")}
      </div>

      <div>
        <span className="label">
          الصور ({photos.length}/{MAX_IMAGES}) - الصورة الأولى هي الغلاف، اسحبوا الصور لترتيبها
        </span>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="photos">
          {photos.map((p, i) => (
            <li
              key={p.kind === "existing" ? p.id : p.localId}
              draggable
              onDragStart={() => (dragIndex.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragIndex.current !== null && move(dragIndex.current, i)}
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <img src={p.src} alt="" className="aspect-[4/3] w-full object-cover" />
              {i === 0 && (
                <span className="bg-brand-700 absolute top-2 right-2 rounded-full px-2 py-0.5 text-xs text-white">
                  الغلاف
                </span>
              )}
              <div className="absolute top-2 left-2 flex gap-1">
                {i > 0 && (
                  <button
                    type="button"
                    title="اجعلها الغلاف"
                    onClick={() => move(i, 0)}
                    className="rounded-full bg-white/90 p-1 text-amber-600"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  title="شيل الصورة"
                  onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))}
                  className="rounded-full bg-white/90 p-1 text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {p.kind === "upload" && (
                <div className="p-2">
                  {p.error ? (
                    <p className="text-xs text-red-600">{p.error}</p>
                  ) : (
                    <div
                      className="h-2 overflow-hidden rounded-full bg-slate-100"
                      role="progressbar"
                      aria-valuenow={p.progress}
                    >
                      <div
                        className={`h-full transition-all ${p.key ? "bg-green-500" : "bg-brand-500"}`}
                        style={{ width: `${p.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
          {photos.length < MAX_IMAGES && (
            <li>
              <label className="hover:border-brand-500 flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-500">
                <ImagePlus className="h-6 w-6" />
                زيدوا صور
                <input
                  ref={fileInput}
                  type="file"
                  accept={IMAGE_TYPES.join(",")}
                  multiple
                  className="sr-only"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </label>
            </li>
          )}
        </ul>
        {fieldError("images")}
      </div>

      <button className="btn-primary" disabled={pending || uploading}>
        {pending ? "عم ننشر..." : uploading ? "عم نرفع الصور..." : submitLabel}
      </button>
    </form>
  );
}
