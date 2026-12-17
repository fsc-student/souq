// Object storage (S3 API). In development this is the local S3-compatible server (adobe/s3mock).
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const bucket = process.env.S3_BUCKET ?? "souq";

function client(endpoint: string | undefined) {
  return new S3Client({
    endpoint,
    region: process.env.S3_REGION ?? "us-east-1",
    forcePathStyle: true, // http://host/bucket/key, as local S3 servers expect
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "change-me",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "change-me",
    },
  });
}

// The server talks to S3_ENDPOINT; browsers use S3_PUBLIC_URL (they can differ inside Docker).
const s3 = client(process.env.S3_ENDPOINT);
const s3Public = client(process.env.S3_PUBLIC_URL ?? process.env.S3_ENDPOINT);

export function publicUrl(key: string) {
  const base = process.env.S3_PUBLIC_URL ?? process.env.S3_ENDPOINT;
  return `${base}/${bucket}/${key}`;
}

export async function putObject(key: string, body: Buffer, contentType: string) {
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return key;
}

export async function getObject(key: string): Promise<Buffer> {
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  return Buffer.from(await res.Body!.transformToByteArray());
}

export async function deleteObjects(keys: string[]) {
  if (keys.length === 0) return;
  await s3.send(
    new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys.map((Key) => ({ Key })) } }),
  );
}

/** A short-lived URL the browser can PUT one file to, straight to storage. */
export async function presignUpload(key: string, contentType: string, expiresIn = 300) {
  return getSignedUrl(
    s3Public,
    new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
    {
      expiresIn,
    },
  );
}
