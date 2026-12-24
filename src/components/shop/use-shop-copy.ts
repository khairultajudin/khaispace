"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { shopEn, shopMs, type ShopCopy } from "@/i18n/dictionaries/shop";

export function useShopCopy(): { copy: ShopCopy; locale: "en" | "ms" } {
  const { locale } = useLocale();
  return { copy: locale === "ms" ? shopMs : shopEn, locale };
}

export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
