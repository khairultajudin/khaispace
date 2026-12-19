"use client";

import Link from "next/link";
import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { BIJAKLOKA_COMPLIANCE } from "@/lib/bijakloka-compliance";

export function BijaklokaPrivacyContent() {
  const { dict } = useLocale();
  useDocumentMetadata("bijaklokaPrivacy");

  const copy = dict.bijakloka.privacy;
  const sections = copy.sections;

  return (
    <>
      <section className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {copy.eyebrow}
          </p>

          <h1 className="mt-4 max-w-[26ch] text-[28px] leading-[1.18] font-medium tracking-[-0.025em] text-ink text-balance sm:text-[36px] sm:leading-[1.14]">
            {copy.headline}
          </h1>

          <p className="mt-5 max-w-[58ch] text-[17px] leading-[1.6] text-ink-muted sm:text-[18px]">
            {copy.lead}
          </p>

          <dl className="mt-8 divide-y divide-hairline rounded-lg border border-hairline bg-surface px-5 py-1 text-sm sm:px-6">
            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.effectiveDate}
              </dt>
              <dd className="font-medium text-ink">
                {copy.metaValues.effectiveDate}
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.policyVersion}
              </dt>
              <dd>
                <span className="inline-block rounded border border-hairline bg-surface-muted px-2 py-0.5 font-mono text-xs text-ink">
                  {copy.metaValues.policyVersion}
                </span>
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.operator}
              </dt>
              <dd className="text-ink">{copy.metaValues.operator}</dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.address}
              </dt>
              <dd className="text-ink">{copy.metaValues.address}</dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.supportEmail}
              </dt>
              <dd>
                <a
                  href={`mailto:${BIJAKLOKA_COMPLIANCE.supportEmail}`}
                  className="font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {copy.metaValues.supportEmail}
                </a>
              </dd>
            </div>

            <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6">
              <dt className="shrink-0 text-ink-subtle sm:w-52">
                {copy.metaLabels.dpo}
              </dt>
              <dd className="text-ink-muted">{copy.metaValues.dpo}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 rounded-lg border border-hairline bg-surface-muted px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-relaxed text-ink-muted">
              {copy.deleteQuickLinkPrompt}
            </p>
            <Link
              href={BIJAKLOKA_COMPLIANCE.deleteAccountPath}
              prefetch={false}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-ink underline decoration-control underline-offset-4 transition-colors hover:decoration-ink"
            >
              <span>{copy.deleteQuickLinkLabel}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-01"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.intro.number}
            </span>
            <div>
              <h2
                id="privacy-section-01"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.intro.title}
              </h2>
              <div className="mt-4 space-y-4">
                {sections.intro.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="max-w-[64ch] text-base leading-[1.7] text-ink-muted"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-02"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.childrenConsent.number}
            </span>
            <div>
              <h2
                id="privacy-section-02"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.childrenConsent.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.childrenConsent.lead}
              </p>
              <ol className="mt-5 space-y-4">
                {sections.childrenConsent.items.map((item, idx) => (
                  <li
                    key={item.label}
                    className="rounded-lg border border-hairline bg-surface p-4 sm:p-5"
                  >
                    <p className="text-sm font-medium text-ink">
                      <span className="mr-2 font-mono text-xs text-ink-subtle">
                        {idx + 1}.
                      </span>
                      {item.label}
                    </p>
                    <p className="mt-1.5 text-sm leading-[1.7] text-ink-muted">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-03"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.dataCollected.number}
            </span>
            <div>
              <h2
                id="privacy-section-03"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.dataCollected.title}
              </h2>

              <h3 className="mt-6 text-base font-medium text-ink">
                {sections.dataCollected.collectedTitle}
              </h3>
              <ul className="mt-3 space-y-4">
                {sections.dataCollected.collectedItems.map((item) => (
                  <li key={item.label} className="max-w-[64ch]">
                    <p className="text-sm font-medium text-ink">{item.label}</p>
                    <p className="mt-1 text-sm leading-[1.7] text-ink-muted">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ul>

              <h3 className="mt-8 text-base font-medium text-ink">
                {sections.dataCollected.neverCollectedTitle}
              </h3>
              <p className="mt-2 max-w-[64ch] text-sm leading-[1.7] text-ink-muted">
                {sections.dataCollected.neverCollectedLead}
              </p>
              <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm leading-[1.7] text-ink-muted">
                {sections.dataCollected.neverCollectedItems.map((item) => (
                  <li key={item} className="max-w-[62ch]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-04"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.purposes.number}
            </span>
            <div>
              <h2
                id="privacy-section-04"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.purposes.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.purposes.lead}
              </p>
              <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-[1.7] text-ink-muted">
                {sections.purposes.items.map((item) => (
                  <li key={item} className="max-w-[62ch]">
                    {item}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-05"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.processors.number}
            </span>
            <div>
              <h2
                id="privacy-section-05"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.processors.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.processors.lead}
              </p>

              {/* Stacked cards on narrow mobile for zero horizontal overflow */}
              <div className="mt-5 space-y-3 sm:hidden">
                {sections.processors.rows.map((row) => (
                  <div
                    key={row.processor}
                    className="rounded-lg border border-hairline bg-surface p-4 text-sm"
                  >
                    <p className="font-medium text-ink">{row.processor}</p>
                    <p className="mt-1 font-mono text-xs text-ink-subtle">
                      {row.region}
                    </p>
                    <p className="mt-2 leading-[1.65] text-ink-muted">
                      {row.purpose}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clean bordered table on sm+ viewports */}
              <div className="mt-5 hidden overflow-hidden rounded-lg border border-hairline bg-surface sm:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline bg-surface-muted text-xs font-medium uppercase tracking-[0.04em] text-ink-subtle">
                      <th scope="col" className="px-4 py-3">
                        {sections.processors.tableHeaders.processor}
                      </th>
                      <th scope="col" className="px-4 py-3">
                        {sections.processors.tableHeaders.region}
                      </th>
                      <th scope="col" className="px-4 py-3">
                        {sections.processors.tableHeaders.purpose}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {sections.processors.rows.map((row) => (
                      <tr key={row.processor} className="align-top">
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {row.processor}
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted">
                          {row.region}
                        </td>
                        <td className="px-4 py-3.5 leading-[1.65] text-ink-muted">
                          {row.purpose}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 max-w-[64ch] text-sm leading-[1.7] text-ink-muted">
                {sections.processors.crossBorderNote}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-06"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.security.number}
            </span>
            <div>
              <h2
                id="privacy-section-06"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.security.title}
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-[1.7] text-ink-muted">
                {sections.security.items.map((item) => (
                  <li key={item} className="max-w-[62ch]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-07"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.retentionRights.number}
            </span>
            <div>
              <h2
                id="privacy-section-07"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.retentionRights.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.retentionRights.lead}
              </p>
              <p className="mt-4 max-w-[64ch] text-sm font-medium text-ink">
                {sections.retentionRights.rightsLead}
              </p>
              <ol className="mt-3 space-y-3">
                {sections.retentionRights.rights.map((right, idx) => (
                  <li key={right.label} className="max-w-[64ch]">
                    <p className="text-sm font-medium text-ink">
                      <span className="mr-2 font-mono text-xs text-ink-subtle">
                        {idx + 1}.
                      </span>
                      {right.label}
                    </p>
                    <p className="mt-1 pl-5 text-sm leading-[1.7] text-ink-muted">
                      {right.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-08"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.deletion.number}
            </span>
            <div>
              <h2
                id="privacy-section-08"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.deletion.title}
              </h2>

              <ul className="mt-4 space-y-4">
                <li className="max-w-[64ch]">
                  <p className="text-sm font-medium text-ink">
                    {sections.deletion.inAppLabel}
                  </p>
                  <p className="mt-1 text-sm leading-[1.7] text-ink-muted">
                    {sections.deletion.inAppDetail}
                  </p>
                </li>
                <li className="max-w-[64ch]">
                  <p className="text-sm font-medium text-ink">
                    {sections.deletion.webLabel}
                  </p>
                  <p className="mt-1 text-sm leading-[1.7] text-ink-muted">
                    {sections.deletion.webDetail}
                  </p>
                </li>
              </ul>

              <div className="mt-5">
                <ButtonLink
                  href={BIJAKLOKA_COMPLIANCE.deleteAccountPath}
                  prefetch={false}
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto"
                >
                  {sections.deletion.webCtaLabel}
                </ButtonLink>
              </div>

              <p className="mt-5 max-w-[64ch] text-sm leading-[1.7] text-ink-muted">
                {sections.deletion.erasureSummary}
              </p>
              <p className="mt-3 max-w-[64ch] text-xs leading-[1.7] text-ink-subtle">
                {sections.deletion.statutoryNote}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-09"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.updates.number}
            </span>
            <div>
              <h2
                id="privacy-section-09"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.updates.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.updates.body}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="privacy-section-10"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <div className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4">
            <span className="font-mono text-xs text-ink-subtle">
              {sections.contact.number}
            </span>
            <div>
              <h2
                id="privacy-section-10"
                className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
              >
                {sections.contact.title}
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-ink-muted">
                {sections.contact.lead}
              </p>

              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <dt className="shrink-0 text-ink-subtle sm:w-36">
                    {sections.contact.operatorLabel}
                  </dt>
                  <dd className="text-ink">{copy.metaValues.operator}</dd>
                </div>

                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <dt className="shrink-0 text-ink-subtle sm:w-36">
                    {sections.contact.emailLabel}
                  </dt>
                  <dd>
                    <a
                      href={`mailto:${BIJAKLOKA_COMPLIANCE.supportEmail}`}
                      className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
                    >
                      {BIJAKLOKA_COMPLIANCE.supportEmail}
                    </a>
                  </dd>
                </div>

                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <dt className="shrink-0 text-ink-subtle sm:w-36">
                    {sections.contact.dpoLabel}
                  </dt>
                  <dd className="text-ink-muted">{copy.metaValues.dpo}</dd>
                </div>

                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <dt className="shrink-0 text-ink-subtle sm:w-36">
                    {sections.contact.addressLabel}
                  </dt>
                  <dd className="text-ink-muted">
                    {BIJAKLOKA_COMPLIANCE.address}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
