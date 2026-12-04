"use client";

import Link from "next/link";
import { useLocale } from "@/components/layout/locale-provider";
import { Container } from "@/components/ui/container";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = useLocale();

  return (
    <section className="pt-16 pb-20 sm:pt-24 sm:pb-28">
      <Container>
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
          {dict.common.error.eyebrow}
        </p>

        <h1 className="mt-4 max-w-[24ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink sm:text-[36px] sm:leading-[1.14]">
          {dict.common.error.title}
        </h1>

        <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
          {dict.common.error.description}
        </p>

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink sm:w-auto"
          >
            {dict.common.error.retryCta}
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
          >
            {dict.common.error.backHomeCta}
          </Link>
        </div>
      </Container>
    </section>
  );
}
