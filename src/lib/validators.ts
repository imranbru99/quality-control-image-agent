import { CHECK_RESULTS } from "@/lib/constants";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOT_CODE = /^[A-Z0-9][A-Z0-9-]{2,24}$/;
const SKU = /^[A-Z0-9][A-Z0-9._/-]{0,40}$/;
const FILENAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;
const MEDIA_PATH = /^\/media\/[A-Za-z0-9._-]+$/;

const RETURN_PREFIXES = ["/lane", "/lots", "/results", "/notifications", "/profile", "/preferences", "/admin"];

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function firstQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  const path = value.split("?")[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("..")) return "/lane";
  const ok = RETURN_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  return ok ? path.slice(0, 200) : "/lane";
}

export function safeReturn(value: string, fallback: string) {
  const path = value.split("?")[0] ?? "";
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("..")) return fallback;
  const ok = RETURN_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
  return ok ? path.slice(0, 200) : fallback;
}

export function landingPath(role: string, nextPath: string) {
  const next = safeNext(nextPath);
  if (role !== "ADMIN" && role !== "STAFF" && next.startsWith("/admin")) return "/lane";
  if (nextPath && next !== "/lane") return next;
  if (role === "ADMIN" || role === "STAFF") return "/admin";
  return "/lane";
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone)) return "phone" as const;
  return null;
}

export function validateTitle(title: string) {
  if (title.length > 80) return "title" as const;
  return null;
}

export function validateLotCode(value: string) {
  if (!LOT_CODE.test(value)) return "code" as const;
  return null;
}

export function validateProduct(value: string) {
  if (value.length < 2 || value.length > 120) return "product" as const;
  return null;
}

export function validateSku(value: string) {
  if (!SKU.test(value)) return "sku" as const;
  return null;
}

export function validateStation(value: string) {
  if (value.length < 2 || value.length > 80) return "station" as const;
  return null;
}

export function validateNotes(value: string) {
  if (value.length > 2000) return "notes" as const;
  return null;
}

export function validateCheckName(value: string) {
  if (value.length < 2 || value.length > 80) return "check-name" as const;
  return null;
}

export function validateCheckResult(value: string) {
  if (!isOneOf(value, CHECK_RESULTS)) return "check-result" as const;
  return null;
}

export function validateFilename(value: string) {
  if (!FILENAME.test(value)) return "filename" as const;
  return null;
}

export function validatePhotoNote(value: string) {
  if (value.length > 500) return "photo-note" as const;
  return null;
}

export function validateSlug(slug: string) {
  if (!SLUG.test(slug) || slug.length > 80) return "slug" as const;
  return null;
}

export function validateMediaPath(value: string) {
  return MEDIA_PATH.test(value);
}

export function parseBounded(raw: string, min: number, max: number) {
  if (raw.length < min || raw.length > max) return null;
  return raw;
}

export function parseIntIn(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

export function parseSortOrder(raw: string) {
  return parseIntIn(raw, 0, 999);
}

export function flagOn(formData: FormData, name: string) {
  return formData.getAll(name).map(String).includes("true") || formData.getAll(name).map(String).includes("yes");
}
