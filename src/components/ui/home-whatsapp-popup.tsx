"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale } from "@/components/layout/locale-provider";
import { CTA_ROUTE } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

function WhatsAppIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.5 9.2c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.6 1.4c.1.2.1.4 0 .6l-.4.5c-.1.1-.2.3-.1.5.4.7 1 1.3 1.7 1.7.2.1.4 0 .5-.1l.5-.4c.2-.1.4-.1.6 0l1.4.6c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.5.3-1.4.5-2.6 0-1.6-.6-3-2-3.6-3.6-.5-1.2-.3-2.1 0-2.6Z" />
    </svg>
  );
}

export function HomeWhatsAppPopup() {
  const { dict } = useLocale();
  const copy = dict.home.whatsappPopup;
  const [isOpen, setIsOpen] = useState(false);

  const dialogId = useId();
  const titleId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    dialogRef.current?.focus({ preventScroll: true });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  function handleCloseClick() {
    setIsOpen(false);
    launcherRef.current?.focus();
  }

  return (
    <div ref={wrapperRef}>
      {isOpen ? (
        <div
          ref={dialogRef}
          id={dialogId}
          role="dialog"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="fixed right-4 bottom-[4.5rem] z-40 max-h-[calc(100dvh-6rem)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-hairline bg-surface p-5 shadow-md focus:outline-none sm:right-6 sm:bottom-20"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id={titleId}
                className="text-base font-medium tracking-[-0.01em] text-ink"
              >
                {copy.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                {copy.description}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCloseClick}
              aria-label={copy.closeAriaLabel}
              className="-mt-2 -mr-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-lg leading-none text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="mt-4 flex flex-col items-center">
            <div className="rounded-lg border border-hairline bg-surface p-3">
              <Image
                src={siteConfig.whatsappQrImage}
                alt={copy.qrAlt}
                width={168}
                height={168}
                loading="lazy"
                className="h-[168px] w-[168px] object-contain"
              />
            </div>
            <p className="mt-2 font-mono text-xs text-ink-subtle">
              {siteConfig.contactPhone}
            </p>
          </div>

          <div className="mt-4 flex flex-col items-center gap-2">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-whatsapp px-4 py-2.5 text-sm font-medium text-surface transition-colors hover:bg-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span>{copy.openWhatsAppCta}</span>
              <span aria-hidden="true">→</span>
            </a>

            <Link
              href={CTA_ROUTE}
              onClick={() => setIsOpen(false)}
              className="inline-flex min-h-11 items-center justify-center text-xs font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            >
              {copy.briefLinkLabel}
            </Link>
          </div>
        </div>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        aria-label={copy.launcherAriaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed right-4 bottom-4 z-40 inline-flex min-h-11 items-center gap-2 rounded-full bg-whatsapp px-4 py-2 text-sm font-medium text-surface shadow-sm transition-colors hover:bg-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:right-6 sm:bottom-6"
      >
        <WhatsAppIcon />
        <span>{copy.launcherLabel}</span>
      </button>
    </div>
  );
}
