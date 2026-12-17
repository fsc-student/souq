import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { presignSchema } from "@/lib/schemas/listing";
import { auth } from "@/server/auth";
import { presignUpload } from "@/server/storage";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

// The browser asks for a short-lived upload URL, then sends the photo straight to storage.
// The file never passes through our server; we only check who is asking and what they send.
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return NextResponse.json({ error: "سجّلوا الدخول أول" }, { status: 401 });

  const parsed = presignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "طلب غلط" }, { status: 400 });
  }

  const { contentType } = parsed.data;
  const key = `uploads/${session.user.id}/${randomUUID()}.${EXT[contentType]}`;
  const url = await presignUpload(key, contentType, 300); // valid for 5 minutes
  return NextResponse.json({ key, url });
}
