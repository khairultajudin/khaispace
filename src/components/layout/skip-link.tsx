"use client";

import { useLocale } from "@/components/layout/locale-provider";

export function SkipLink() {
  const { dict } = useLocale();

  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-canvas"
    >
      {dict.common.skipToContent}
    </a>
  );
}
