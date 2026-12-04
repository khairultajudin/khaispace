export const LOCALES = ["en", "ms"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_STORAGE_KEY = "khaispace:locale";

export const LOCALE_META: Record<
  Locale,
  {
    uiLabel: "EN" | "BM";
    htmlLang: "en" | "ms";
    ogLocale: string;
    nativeName: string;
  }
> = {
  en: {
    uiLabel: "EN",
    htmlLang: "en",
    ogLocale: "en_US",
    nativeName: "English",
  },
  ms: {
    uiLabel: "BM",
    htmlLang: "ms",
    ogLocale: "ms_MY",
    nativeName: "Bahasa Melayu",
  },
};
