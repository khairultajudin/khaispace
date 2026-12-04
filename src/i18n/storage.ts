import { isLocale } from "@/i18n";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "@/i18n/config";

export type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export function createLocaleMemoryStore(
  initialLocale: Locale = DEFAULT_LOCALE,
) {
  let memoryLocale: Locale = initialLocale;

  function readLocale(storage?: StorageLike | null): Locale {
    if (!storage) {
      return memoryLocale;
    }
    try {
      const stored = storage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) {
        memoryLocale = stored;
        return stored;
      }
      return memoryLocale;
    } catch {
      return memoryLocale;
    }
  }

  function writeLocale(
    nextLocale: Locale,
    storage?: StorageLike | null,
  ): Locale {
    memoryLocale = nextLocale;
    if (!storage) {
      return memoryLocale;
    }
    try {
      storage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Fall back to module memory when storage is blocked
    }
    return memoryLocale;
  }

  return { readLocale, writeLocale };
}
