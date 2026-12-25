import { BRAND } from "@/config/brand";

/**
 * Formats AUD cents into "A$00.00" (for 0 placeholder) or "A$29.00".
 */
export function formatAud(cents: number): string {
  if (!Number.isFinite(cents) || cents <= 0) {
    return `${BRAND.currencySymbol}00.00`;
  }
  const dollars = (cents / 100).toFixed(2);
  return `${BRAND.currencySymbol}${dollars}`;
}

export function isPlaceholderPrice(cents: number): boolean {
  return !Number.isFinite(cents) || cents < 50;
}

export function formatDateAu(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-AU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
