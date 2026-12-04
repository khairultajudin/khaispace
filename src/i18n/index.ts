import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config";
import { enDictionary } from "@/i18n/dictionaries/en";
import { msDictionary } from "@/i18n/dictionaries/ms";
import type { SiteDictionary } from "@/i18n/types";

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  en: enDictionary,
  ms: msDictionary,
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

export function normalizeLocaleParam(
  value: string | null | undefined,
): Locale | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (normalized === "en") return "en";
  if (normalized === "ms" || normalized === "bm") return "ms";
  return null;
}

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}
