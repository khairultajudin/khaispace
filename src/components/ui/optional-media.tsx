"use client";

import Image from "next/image";
import { useLocale } from "@/components/layout/locale-provider";
import { cn } from "@/lib/cn";
import { getMediaSlot, type MediaSlotId } from "@/lib/media";

type OptionalMediaProps = {
  slot: MediaSlotId;
  className?: string;
  sizes?: string;
};

export function OptionalMedia({
  slot,
  className,
  sizes = "(max-width: 768px) 100vw, 704px",
}: OptionalMediaProps) {
  const { locale } = useLocale();
  const asset = getMediaSlot(slot);

  if (!asset) {
    return null;
  }

  return (
    <figure className={cn("w-full", className)}>
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-hairline bg-surface-muted",
          asset.aspectClass,
        )}
      >
        <Image
          src={asset.src}
          alt={asset.alt[locale]}
          width={asset.width}
          height={asset.height}
          sizes={sizes}
          priority={asset.priority}
          className="h-full w-full object-cover"
        />
      </div>
      {asset.caption ? (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-ink-subtle">
          {asset.caption[locale]}
        </figcaption>
      ) : null}
    </figure>
  );
}
