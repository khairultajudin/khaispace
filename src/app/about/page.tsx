import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "About",
  description: enDictionary.meta.about.description,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
      <Container>
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
          {enDictionary.about.eyebrow}
        </p>
        <h1 className="mt-4 max-w-[26ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink sm:text-[36px] sm:leading-[1.14]">
          {enDictionary.about.headline}
        </h1>
        <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
          {enDictionary.about.lead}
        </p>
        <div className="mt-8">
          <Link
            href="/start-a-project"
            className="inline-flex min-h-11 items-center text-sm font-medium text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
          >
            {enDictionary.about.ctaButton}
          </Link>
        </div>
      </Container>
    </section>
  );
}
