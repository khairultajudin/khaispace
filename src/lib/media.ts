import type { Locale } from "@/i18n/config";

export type MediaSlotId = "homeVisual" | "aboutPortrait";

export type OptionalMediaAsset = {
  src: `/images/${string}`;
  width: number;
  height: number;
  aspectClass: "aspect-[4/3]" | "aspect-[3/2]" | "aspect-[4/5]" | "aspect-[16/10]";
  alt: Record<Locale, string>;
  caption?: Record<Locale, string>;
  priority?: boolean;
};

/**
 * A `null` slot means no asset has been staged yet; pages stay in
 * a complete typography-first layout with zero placeholder boxes or 404s.
 */
export const mediaSlots: Record<MediaSlotId, OptionalMediaAsset | null> = {
  homeVisual: null,
  aboutPortrait: null,
};

export function getMediaSlot(id: MediaSlotId): OptionalMediaAsset | null {
  return mediaSlots[id];
}
