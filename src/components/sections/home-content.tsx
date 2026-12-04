"use client";

import Link from "next/link";
import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { HomeWhatsAppPopup } from "@/components/ui/home-whatsapp-popup";
import { OptionalMedia } from "@/components/ui/optional-media";
import { CTA_ROUTE } from "@/lib/routes";

export function HomeContent() {
  const { dict } = useLocale();
  useDocumentMetadata("home");

  return (
    <>
      <section className="pt-16 pb-24 sm:pt-24 sm:pb-28">
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {dict.home.eyebrow}
          </p>

          <h1 className="mt-4 max-w-[22ch] text-[34px] leading-[1.12] font-medium tracking-[-0.03em] text-ink text-balance sm:text-[48px] sm:leading-[1.08]">
            {dict.home.headline}
          </h1>

          <p className="mt-6 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
            {dict.home.subheadline}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <ButtonLink
              href={CTA_ROUTE}
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              {dict.home.primaryCta}
            </ButtonLink>

            <Link
              href="/about"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            >
              <span>{dict.home.secondaryCta}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <OptionalMedia slot="homeVisual" className="mt-12" />
        </Container>
      </section>

      <HomeWhatsAppPopup />
    </>
  );
}
