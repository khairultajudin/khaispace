"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "@/i18n/config";
import { getDictionary, normalizeLocaleParam } from "@/i18n";
import { createLocaleMemoryStore } from "@/i18n/storage";
import type { RouteKey, SiteDictionary } from "@/i18n/types";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (nextLocale: Locale) => void;
  dict: SiteDictionary;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

const listeners = new Set<() => void>();
const localeStore = createLocaleMemoryStore(DEFAULT_LOCALE);

function emitLocaleChange() {
  for (const listener of listeners) {
    listener();
  }
}

function getSafeLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getServerLocaleSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

function getClientLocaleSnapshot(): Locale {
  return localeStore.readLocale(getSafeLocalStorage());
}

function subscribeLocale(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function persistLocale(nextLocale: Locale) {
  localeStore.writeLocale(nextLocale, getSafeLocalStorage());
  emitLocaleChange();
}

function syncDocumentMetadata(title: string, description: string) {
  if (document.title !== title) {
    document.title = title;
  }
  const descriptionTags = document.querySelectorAll<HTMLMetaElement>(
    'meta[name="description"]',
  );
  for (const tag of descriptionTags) {
    if (tag.content !== description) {
      tag.content = description;
    }
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getClientLocaleSnapshot,
    getServerLocaleSnapshot,
  );

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("lang");
    const nextLocale = normalizeLocaleParam(param);
    if (nextLocale) {
      persistLocale(nextLocale);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = LOCALE_META[locale].htmlLang;
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    persistLocale(nextLocale);
  }, []);

  const dict = getDictionary(locale);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, dict }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}

export function useDocumentMetadata(routeKey: RouteKey) {
  const { dict } = useLocale();
  const meta = dict.meta[routeKey];

  useEffect(() => {
    const apply = () => syncDocumentMetadata(meta.title, meta.description);
    apply();

    const rafId = window.requestAnimationFrame(apply);
    const observer =
      typeof MutationObserver !== "undefined" && document.head
        ? new MutationObserver(apply)
        : null;

    observer?.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["content"],
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [meta.description, meta.title]);
}
