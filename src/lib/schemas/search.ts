import { z } from "zod";
import { CITIES } from "../cities";

export const SORTS = ["relevance", "new", "price_asc", "price_desc"] as const;
export type Sort = (typeof SORTS)[number];
export const PAGE_SIZE = 20;

// Every filter lives in the URL. The server reads it and checks it with Zod before using it.
// A broken value is dropped (catch) instead of breaking the page.
const optionalNumber = z.coerce.number().nonnegative().max(100_000_000).optional().catch(undefined);

export const searchSchema = z
  .object({
    q: z.string().trim().max(100).optional().catch(undefined),
    category: z
      .string()
      .regex(/^[a-z-]{2,30}$/)
      .optional()
      .catch(undefined),
    city: z.enum(CITIES).optional().catch(undefined),
    min: optionalNumber,
    max: optionalNumber,
    sort: z.enum(SORTS).optional().catch(undefined),
    page: z.coerce.number().int().min(1).max(500).default(1).catch(1),
  })
  .transform((s) => ({ ...s, q: s.q || undefined }));

export type SearchParams = z.infer<typeof searchSchema>;

/** Reads Next.js searchParams (string | string[]) into a checked object. */
export function parseSearchParams(raw: Record<string, string | string[] | undefined>): SearchParams {
  const flat = Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v === "" ? undefined : v]),
  );
  return searchSchema.parse(flat);
}

/** Builds a /search URL from filters, dropping empty values (used for links and pagination). */
export function searchHref(params: Partial<Record<keyof SearchParams, string | number | undefined>>) {
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "" || (k === "page" && Number(v) === 1)) continue;
    usp.set(k, String(v));
  }
  const qs = usp.toString();
  return qs ? `/search?${qs}` : "/search";
}
