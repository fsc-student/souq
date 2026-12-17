"use client";

import { useActionState, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { CITIES } from "@/lib/cities";
import { AVATAR_TYPES, checkAvatarFile } from "@/lib/schemas/profile";
import { updateProfile, type ProfileState } from "@/server/actions/profile";

type Props = { user: { name: string; email: string; city: string; phone: string; imageUrl: string | null } };

export function ProfileForm({ user }: Props) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  const [fileError, setFileError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    setPreview(null);
    if (!file) return;
    // The browser checks first for a quick message; the server checks again.
    const problem = checkAvatarFile(file);
    if (problem) {
      setFileError(problem);
      e.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
  }

  const error = fileError ?? state.error;
  return (
    <form action={action} className="card max-w-xl space-y-4 p-6">
      <div className="flex items-center gap-4">
        <Avatar name={user.name} src={preview ?? user.imageUrl} size={80} />
        <div>
          <label className="label" htmlFor="avatar">
            صورة الحساب
          </label>
          <input
            id="avatar"
            name="avatar"
            type="file"
            accept={AVATAR_TYPES.join(",")}
            onChange={onFileChange}
            className="text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">JPEG أو PNG أو WebP، لحد 5 ميغا</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {state.ok && !error && (
        <p className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-700">انحفظت التغييرات</p>
      )}
      <div>
        <label className="label">الإيميل</label>
        <p dir="ltr" className="text-end text-sm text-slate-600">
          {user.email}
        </p>
      </div>
      <div>
        <label className="label" htmlFor="name">
          الاسم
        </label>
        <input id="name" name="name" defaultValue={user.name} className="input" required />
        {state.fieldErrors?.name && <p className="mt-1 text-xs text-red-600">{state.fieldErrors.name[0]}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="city">
            المدينة
          </label>
          <select id="city" name="city" defaultValue={user.city} className="input">
            <option value="">بدون</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="phone">
            التلفون
          </label>
          <input id="phone" name="phone" dir="ltr" defaultValue={user.phone} className="input" />
          {state.fieldErrors?.phone && (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.phone[0]}</p>
          )}
        </div>
      </div>
      <button className="btn-primary" disabled={pending}>
        {pending ? "عم نحفظ..." : "حفظ"}
      </button>
    </form>
  );
}
