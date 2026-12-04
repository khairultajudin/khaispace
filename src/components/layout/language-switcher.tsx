"use client";

import { useState } from "react";
import { useLocale } from "@/components/layout/locale-provider";
import { getDictionary } from "@/i18n";
import { LOCALE_META, LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function LanguageSwitcher() {
  const { locale, setLocale, dict } = useLocale();
  const [announcement, setAnnouncement] = useState("");

  function handleSwitch(nextLocale: Locale) {
    if (nextLocale === locale) return;
    setLocale(nextLocale);
    setAnnouncement(getDictionary(nextLocale).common.switchLocaleAnnouncement);
  }

  return (
    <div
      role="group"
      aria-label={dict.common.languageSwitcherLabel}
      className="inline-flex shrink-0 items-center rounded-lg border border-control bg-surface p-0.5 font-mono text-xs"
    >
      {LOCALES.map((item, index) => {
        const meta = LOCALE_META[item];
        const isActive = locale === item;
        return (
          <div key={item} className="inline-flex items-center">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="px-0.5 text-hairline select-none"
              >
                |
              </span>
            ) : null}
            <button
              type="button"
              lang={meta.htmlLang}
              aria-pressed={isActive}
              aria-label={dict.common.switchToLocaleLabel[item]}
              onClick={() => handleSwitch(item)}
              className={cn(
                "inline-flex min-h-11 min-w-[34px] items-center justify-center rounded-md px-2 text-xs transition-colors sm:min-w-10",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                isActive
                  ? "bg-ink font-semibold text-canvas"
                  : "font-medium text-ink-muted hover:bg-surface-muted hover:text-ink",
              )}
            >
              {meta.uiLabel}
            </button>
          </div>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
