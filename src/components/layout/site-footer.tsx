"use client";

import { useLocale } from "@/components/layout/locale-provider";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  const { dict } = useLocale();

  return (
    <footer className="mt-auto border-t border-hairline bg-canvas py-8 sm:py-10">
      <Container className="flex flex-col gap-1.5 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>{dict.footer.disciplines}</p>
        <p className="font-mono">{dict.footer.domainLabel}</p>
      </Container>
    </footer>
  );
}
