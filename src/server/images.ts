// Image processing with sharp: resize, convert to WebP, and read the real size.
import sharp from "sharp";

export const AVATAR_SIZE = 256;

/** Profile photo: a 256x256 WebP square. */
export async function makeAvatar(input: Buffer) {
  return sharp(input)
    .rotate()
    .resize(AVATAR_SIZE, AVATAR_SIZE, { fit: "cover" })
    .webp({ quality: 82 })
    .toBuffer();
}

/** Listing photo: a large WebP (max 1200 px wide) and a thumbnail (400 px wide), with real sizes. */
export async function makeListingImages(input: Buffer) {
  const base = sharp(input).rotate();
  const large = await base
    .clone()
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const thumb = await base
    .clone()
    .resize({ width: 400, withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer({ resolveWithObject: true });
  return {
    large: large.data,
    thumb: thumb.data,
    width: large.info.width,
    height: large.info.height,
  };
}
