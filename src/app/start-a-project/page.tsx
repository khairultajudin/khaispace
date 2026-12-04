import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { enDictionary } from "@/i18n/dictionaries/en";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Start a Project",
  description: enDictionary.meta.startProject.description,
  alternates: { canonical: "/start-a-project" },
};

export default function StartAProjectPage() {
  return (
    <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
      <Container>
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
          {enDictionary.startProject.eyebrow}
        </p>
        <h1 className="mt-4 max-w-[26ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink sm:text-[36px] sm:leading-[1.14]">
          {enDictionary.startProject.headline}
        </h1>
        <p className="mt-5 max-w-[54ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
          {enDictionary.startProject.lead}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={siteConfig.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas"
          >
            {enDictionary.startProject.openWhatsAppCta}
          </a>
        </div>
      </Container>
    </section>
  );
}
