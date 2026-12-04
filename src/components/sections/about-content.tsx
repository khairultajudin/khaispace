"use client";

import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { OptionalMedia } from "@/components/ui/optional-media";
import { CTA_ROUTE } from "@/lib/routes";

export function AboutContent() {
  const { dict } = useLocale();
  useDocumentMetadata("about");

  return (
    <>
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {dict.about.eyebrow}
          </p>

          <h1 className="mt-4 max-w-[26ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink text-balance sm:text-[36px] sm:leading-[1.14]">
            {dict.about.headline}
          </h1>

          <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
            {dict.about.lead}
          </p>

          <OptionalMedia slot="aboutPortrait" className="mt-8" />
        </Container>
      </section>

      <section
        aria-labelledby="about-capabilities-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <h2
            id="about-capabilities-heading"
            className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle"
          >
            {dict.about.capabilitiesTitle}
          </h2>

          <ul className="mt-6 space-y-6">
            {dict.about.capabilities.map((item) => (
              <li key={item.title}>
                <h3 className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-[62ch] text-base leading-[1.7] text-ink-muted">
                  {item.summary}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="about-principles-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <h2
            id="about-principles-heading"
            className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle"
          >
            {dict.about.principlesTitle}
          </h2>

          <ol className="mt-6 space-y-6">
            {dict.about.principles.map((item) => (
              <li
                key={item.number}
                className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4"
              >
                <span className="font-mono text-xs text-ink-subtle">
                  {item.number}
                </span>
                <div>
                  <h3 className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 max-w-[62ch] text-base leading-[1.7] text-ink-muted">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="border-t border-hairline py-10 sm:py-12">
        <Container>
          <p className="text-base leading-[1.7] text-ink-muted">
            {dict.about.ctaPrompt}
          </p>
          <div className="mt-4">
            <ButtonLink
              href={CTA_ROUTE}
              variant="primary"
              size="md"
              className="w-full sm:w-auto"
            >
              {dict.about.ctaButton}
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
