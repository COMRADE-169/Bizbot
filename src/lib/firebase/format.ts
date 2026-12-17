import type { Timestamp } from "firebase/firestore";

export function formatDate(value: Timestamp | null | undefined): string {
  if (!value) return "Not yet";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value.toDate());
}

export function formatShortDate(value: Timestamp | null | undefined): string {
  if (!value) return "—";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(value.toDate());
}

export function initials(value: string): string {
  const clean = value.trim();
  if (!clean) return "B";

  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return clean.slice(0, 2).toUpperCase();
}

export function fieldString(data: Record<string, unknown>, key: string): string {
  const value = data[key];
  return typeof value === "string" ? value : "";
}

export function fieldNullableString(
  data: Record<string, unknown>,
  key: string
): string | null {
  const value = data[key];
  return typeof value === "string" ? value : null;
}

export function fieldTimestamp(
  data: Record<string, unknown>,
  key: string
): Timestamp | null {
  const value = data[key];
  if (value && typeof value === "object" && "toDate" in value) {
    return value as Timestamp;
  }
  return null;
}