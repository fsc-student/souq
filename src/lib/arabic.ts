// Normalises Arabic (and English) text for search. The database has the same rules
// in the SQL function souq_normalize(), used by the generated search columns.
//
//  - removes diacritics (tashkeel) and tatweel
//  - أ إ آ ٱ -> ا
//  - ة -> ه
//  - ى -> ي
//  - lower-cases Latin letters and trims extra spaces

const DIACRITICS_AND_TATWEEL = /[ً-ٰٟـ]/g;
const MAP: Record<string, string> = { أ: "ا", إ: "ا", آ: "ا", ٱ: "ا", ة: "ه", ى: "ي" };

export function normalizeArabic(input: string): string {
  return input
    .replace(DIACRITICS_AND_TATWEEL, "")
    .replace(/[أإآٱةى]/g, (ch) => MAP[ch])
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}
