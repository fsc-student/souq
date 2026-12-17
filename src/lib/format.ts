// Formatting helpers shared by the server and the browser.

const numberFormatters = new Map<string, Intl.NumberFormat>();

/**
 * Formats a price in USD with Latin digits (Arabic-Indic digits off),
 * for example formatPrice(1250) -> "1,250 $" in Arabic or "$1,250" in English.
 * Whole numbers show no decimals; other amounts show two.
 * (Intl's Arabic currency format writes "US$", which flips to "$US" inside RTL text,
 * so the symbol is placed by hand.)
 */
export function formatPrice(amount: number | string, locale: "ar" | "en" = "ar") {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(value)) throw new RangeError(`Invalid price: ${amount}`);
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  const key = `${locale}:${fractionDigits}`;
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    numberFormatters.set(key, formatter);
  }
  const number = formatter.format(value);
  return locale === "ar" ? `${number} $` : `$${number}`;
}
