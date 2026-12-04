"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { Container } from "@/components/ui/container";
import type { WorkTypeId } from "@/i18n/types";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";
import { buildQuickProjectMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const WORK_TYPE_IDS: readonly WorkTypeId[] = [
  "web-app",
  "ai-automation",
  "website",
  "prototype-iot",
  "not-sure",
];

const DEFAULT_WORK_TYPE: WorkTypeId = "not-sure";

export function StartProjectContent() {
  const { locale, dict } = useLocale();
  useDocumentMetadata("startProject");

  const [workType, setWorkType] = useState<WorkTypeId>(DEFAULT_WORK_TYPE);
  const [hasChosenWorkType, setHasChosenWorkType] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const draftMessage = buildQuickProjectMessage(
    { workType, name, note },
    locale,
  );
  const hasCustomInput =
    hasChosenWorkType || name.trim().length > 0 || note.trim().length > 0;
  const whatsappHref = hasCustomInput
    ? buildWhatsAppUrl(draftMessage)
    : siteConfig.whatsappUrl;

  function handleSelectWorkType(id: WorkTypeId) {
    setWorkType(id);
    setHasChosenWorkType(true);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(draftMessage);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts; keep UI quiet
    }
  }

  return (
    <>
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {dict.startProject.eyebrow}
          </p>

          <h1 className="mt-4 max-w-[26ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink text-balance sm:text-[36px] sm:leading-[1.14]">
            {dict.startProject.headline}
          </h1>

          <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
            {dict.startProject.lead}
          </p>
        </Container>
      </section>

      <section
        aria-label={dict.startProject.eyebrow}
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="space-y-7">
            <fieldset>
              <legend className="text-sm font-medium text-ink">
                {dict.startProject.workTypeLabel}
              </legend>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {WORK_TYPE_IDS.map((id) => {
                  const isSelected = workType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectWorkType(id)}
                      className={cn(
                        "min-h-11 rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                        isSelected
                          ? "border-ink bg-ink text-canvas"
                          : "border-control bg-surface text-ink hover:bg-surface-muted",
                      )}
                    >
                      {dict.startProject.workTypes[id].label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="project-name"
                className="block text-sm font-medium text-ink"
              >
                {dict.startProject.nameLabel}
              </label>
              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={dict.startProject.namePlaceholder}
                autoComplete="name"
                className="mt-2 w-full rounded-lg border border-control bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
            </div>

            <div>
              <label
                htmlFor="project-note"
                className="block text-sm font-medium text-ink"
              >
                {dict.startProject.messageLabel}
              </label>
              <textarea
                id="project-note"
                rows={4}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={dict.startProject.messagePlaceholder}
                className="mt-2 w-full rounded-lg border border-control bg-surface px-3.5 py-2.5 text-base leading-[1.6] text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              />
            </div>

            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-[#2A2A27] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink sm:w-auto"
                >
                  <span>{dict.startProject.openWhatsAppCta}</span>
                  <span aria-hidden="true">→</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
                >
                  {copied
                    ? dict.startProject.copiedFeedback
                    : dict.startProject.copyMessageCta}
                </button>
              </div>

              <span className="sr-only" aria-live="polite">
                {copied ? dict.startProject.copiedFeedback : ""}
              </span>

              <p className="mt-3 text-xs leading-relaxed text-ink-subtle">
                {dict.startProject.privacyNote}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="direct-channels-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <h2
            id="direct-channels-heading"
            className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle"
          >
            {dict.startProject.directChannelsTitle}
          </h2>

          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="w-28 shrink-0 text-ink-subtle">
                {dict.startProject.whatsappChannel.label}
              </dt>
              <dd className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ink">
                <span className="font-mono">{siteConfig.whatsappNumber}</span>
                <a
                  href={siteConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 font-medium text-whatsapp underline decoration-hairline underline-offset-4 transition-colors hover:decoration-whatsapp"
                >
                  <span>{dict.startProject.whatsappChannel.ctaLabel}</span>
                  <span aria-hidden="true">→</span>
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="w-28 shrink-0 text-ink-subtle">
                {dict.startProject.emailChannel.label}
              </dt>
              <dd>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {siteConfig.contactEmail}
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="w-28 shrink-0 text-ink-subtle">
                {dict.startProject.locationChannel.label}
              </dt>
              <dd className="text-ink-muted">{siteConfig.location}</dd>
            </div>
          </dl>

          <details className="mt-6">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink">
              {dict.startProject.whatsappChannel.qrSummary}
            </summary>
            <div className="mt-3 inline-block rounded-lg border border-hairline bg-surface p-3">
              <Image
                src={siteConfig.whatsappQrImage}
                alt={dict.startProject.whatsappChannel.qrAlt}
                width={104}
                height={104}
                className="h-24 w-24 object-contain"
              />
            </div>
          </details>
        </Container>
      </section>
    </>
  );
}
