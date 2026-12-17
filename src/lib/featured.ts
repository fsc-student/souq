// "ميّز إعلانك": the price and the length of featuring.
export const FEATURE_PRICE_USD = 5;
export const FEATURE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isFeatured(featuredUntil: Date | string | null | undefined, now = new Date()) {
  return !!featuredUntil && new Date(featuredUntil) > now;
}

/** Featuring adds 7 days, starting from now or from the end of the current featuring. */
export function nextFeaturedUntil(current: Date | null, now = new Date()) {
  const start = current && current > now ? current : now;
  return new Date(start.getTime() + FEATURE_DAYS * DAY_MS);
}
