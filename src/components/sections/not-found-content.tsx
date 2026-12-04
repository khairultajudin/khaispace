"use client";

import Link from "next/link";
import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { CTA_ROUTE } from "@/lib/routes";

export function NotFoundContent() {
  const { dict } = useLocale();
  useDocumentMetadata("notFound");

  return (
    <section className="pt-16 pb-20 sm:pt-24 sm:pb-28">
      <Container>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
          {dict.common.notFound.code}
        </p>

        <h1 className="mt-4 max-w-[24ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink sm:text-[36px] sm:leading-[1.14]">
          {dict.common.notFound.title}
        </h1>

        <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
          {dict.common.notFound.description}
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <ButtonLink
            href="/"
            variant="primary"
            size="md"
            className="w-full sm:w-auto"
          >
            <span>{dict.common.notFound.backHomeCta}</span>
            <span aria-hidden="true">→</span>
          </ButtonLink>

          <Link
            href={CTA_ROUTE}
            className="inline-flex min-h-11 items-center text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {dict.nav.ctaLabel}
          </Link>
        </div>
      </Container>
    </section>
  );
}
