"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Mail } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  useDocumentMetadata,
  useLocale,
} from "@/components/layout/locale-provider";
import { Container } from "@/components/ui/container";
import {
  BIJAKLOKA_COMPLIANCE,
  buildBijaklokaDeletionMailto,
} from "@/lib/bijakloka-compliance";
import {
  executeAccountDeletionCascade,
  getClientBijaklokaSupabaseConfig,
  isDeletionConfirmMatch,
  requestDeletionOtp,
  signOutDeletionSession,
  validateDeleteEmail,
  validateOtpCode,
  verifyDeletionOtp,
} from "@/lib/bijakloka-delete-client";
import { cn } from "@/lib/cn";

type FormStep = "email" | "otp" | "confirm" | "done";

export function BijaklokaDeleteAccountContent() {
  const { locale, dict } = useLocale();
  useDocumentMetadata("bijaklokaDeleteAccount");

  const copy = dict.bijakloka.deleteAccount;
  const supabaseConfig = getClientBijaklokaSupabaseConfig();
  const mailtoHref = buildBijaklokaDeletionMailto(locale);

  const [step, setStep] = useState<FormStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmInput, setConfirmInput] = useState("");
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyEmailDetails() {
    const snippet = `${BIJAKLOKA_COMPLIANCE.supportEmail}\n${copy.optionB.fallback.subjectValue}`;
    try {
      await navigator.clipboard.writeText(snippet);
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

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabaseConfig || isBusy) return;

    setErrorMessage(null);
    if (!validateDeleteEmail(email)) {
      setErrorMessage(copy.optionB.form.errors.invalidEmail);
      return;
    }

    setIsBusy(true);
    const result = await requestDeletionOtp(supabaseConfig, email);
    setIsBusy(false);

    if (!result.ok) {
      if (result.code === "invalid_email") {
        setErrorMessage(copy.optionB.form.errors.invalidEmail);
      } else if (result.code === "rate_limited") {
        setErrorMessage(copy.optionB.form.errors.rateLimited);
      } else {
        setErrorMessage(copy.optionB.form.errors.networkError);
      }
      return;
    }

    setOtp("");
    setStep("otp");
  }

  async function handleResendOtp() {
    if (!supabaseConfig || isBusy) return;
    setErrorMessage(null);
    setIsBusy(true);
    const result = await requestDeletionOtp(supabaseConfig, email);
    setIsBusy(false);

    if (!result.ok) {
      setErrorMessage(
        result.code === "rate_limited"
          ? copy.optionB.form.errors.rateLimited
          : copy.optionB.form.errors.networkError,
      );
    }
  }

  async function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabaseConfig || isBusy) return;

    setErrorMessage(null);
    if (!validateOtpCode(otp)) {
      setErrorMessage(copy.optionB.form.errors.invalidOtp);
      return;
    }

    setIsBusy(true);
    const result = await verifyDeletionOtp(supabaseConfig, email, otp);
    setIsBusy(false);

    if (!result.ok) {
      setErrorMessage(
        result.code === "invalid_otp"
          ? copy.optionB.form.errors.invalidOtp
          : copy.optionB.form.errors.networkError,
      );
      return;
    }

    setAccessToken(result.accessToken);
    setConfirmInput("");
    setStep("confirm");
  }

  async function handleConfirmDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabaseConfig || !accessToken || isBusy) return;
    if (!isDeletionConfirmMatch(confirmInput)) return;

    setErrorMessage(null);
    setIsBusy(true);
    const result = await executeAccountDeletionCascade(
      supabaseConfig,
      accessToken,
    );
    setIsBusy(false);

    if (!result.ok) {
      setErrorMessage(
        result.code === "network_error"
          ? copy.optionB.form.errors.networkError
          : copy.optionB.form.errors.deleteFailed,
      );
      return;
    }

    setAccessToken(null);
    setConfirmInput("");
    setOtp("");
    setStep("done");
  }

  async function handleCancelVerifiedSession() {
    if (supabaseConfig && accessToken) {
      await signOutDeletionSession(supabaseConfig, accessToken);
    }
    setAccessToken(null);
    setConfirmInput("");
    setOtp("");
    setErrorMessage(null);
    setStep("email");
  }

  const canConfirmDelete =
    isDeletionConfirmMatch(confirmInput) && !isBusy && accessToken !== null;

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

          <div className="mt-4">
            <Link
              href={BIJAKLOKA_COMPLIANCE.privacyPath}
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
            >
              <span>{copy.privacyLinkLabel}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <aside
            aria-labelledby="play-subscription-warning-heading"
            className="mt-6 rounded-lg border border-hairline border-l-2 border-l-error bg-surface p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 shrink-0 text-error"
              />
              <div>
                <h2
                  id="play-subscription-warning-heading"
                  className="text-sm font-medium text-ink"
                >
                  {copy.playWarning.title}
                </h2>
                <p className="mt-1.5 text-sm leading-[1.65] text-ink-muted">
                  {copy.playWarning.body}
                </p>
                <p className="mt-2.5 rounded border border-hairline bg-surface-muted px-3 py-2 font-mono text-xs leading-relaxed text-ink">
                  {copy.playWarning.steps}
                </p>
              </div>
            </div>
          </aside>
        </Container>
      </section>

      <section
        aria-labelledby="delete-option-a-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {copy.optionA.eyebrow}
          </p>
          <h2
            id="delete-option-a-heading"
            className="mt-2 text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
          >
            {copy.optionA.title}
          </h2>

          <ol className="mt-6 space-y-4">
            {copy.optionA.steps.map((item, idx) => (
              <li
                key={item}
                className="grid gap-1 sm:grid-cols-[2.5rem_1fr] sm:items-baseline sm:gap-4"
              >
                <span className="font-mono text-xs text-ink-subtle">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="max-w-[62ch] text-base leading-[1.7] text-ink-muted">
                  {item}
                </p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="delete-option-b-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">
            {copy.optionB.eyebrow}
          </p>
          <h2
            id="delete-option-b-heading"
            className="mt-2 text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-[1.28]"
          >
            {copy.optionB.title}
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-[1.7] text-ink-muted">
            {copy.optionB.lead}
          </p>

          {supabaseConfig === null ? (
            <div className="mt-6 rounded-lg border border-hairline bg-surface p-5 sm:p-6">
              <span className="inline-block rounded border border-hairline bg-surface-muted px-2.5 py-0.5 font-mono text-xs text-ink-muted">
                {copy.optionB.fallback.badge}
              </span>
              <h3 className="mt-3 text-base font-medium text-ink">
                {copy.optionB.fallback.title}
              </h3>
              <p className="mt-2 max-w-[62ch] text-sm leading-[1.7] text-ink-muted">
                {copy.optionB.fallback.body}
              </p>

              <dl className="mt-5 space-y-2.5 rounded-lg border border-hairline bg-surface-muted px-4 py-3.5 text-sm">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                  <dt className="shrink-0 text-xs text-ink-subtle sm:w-32">
                    {copy.optionB.fallback.toLabel}
                  </dt>
                  <dd className="font-mono text-xs text-ink sm:text-sm">
                    {BIJAKLOKA_COMPLIANCE.supportEmail}
                  </dd>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
                  <dt className="shrink-0 text-xs text-ink-subtle sm:w-32">
                    {copy.optionB.fallback.subjectLabel}
                  </dt>
                  <dd className="font-mono text-xs text-ink sm:text-sm">
                    {copy.optionB.fallback.subjectValue}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-ink-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink sm:w-auto"
                >
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  <span>{copy.optionB.fallback.emailCta}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmailDetails}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
                >
                  {copied
                    ? copy.optionB.fallback.copiedFeedback
                    : copy.optionB.fallback.copyCta}
                </button>
              </div>

              <span className="sr-only" aria-live="polite">
                {copied ? copy.optionB.fallback.copiedFeedback : ""}
              </span>

              <p className="mt-4 text-xs leading-[1.65] text-ink-subtle">
                {copy.optionB.fallback.instructionNote}
              </p>
            </div>
          ) : (
            <div className="mt-6 rounded-lg border border-hairline bg-surface p-5 sm:p-6">
              {step !== "done" ? (
                <ol
                  aria-label={copy.optionB.title}
                  className="mb-6 flex flex-wrap gap-2 border-b border-hairline pb-4 font-mono text-xs"
                >
                  {(
                    [
                      ["email", copy.optionB.stepLabels.step1],
                      ["otp", copy.optionB.stepLabels.step2],
                      ["confirm", copy.optionB.stepLabels.step3],
                    ] as const
                  ).map(([key, label]) => {
                    const isActive = step === key;
                    return (
                      <li
                        key={key}
                        className={cn(
                          "rounded px-2.5 py-1",
                          isActive
                            ? "bg-ink font-medium text-canvas"
                            : "bg-surface-muted text-ink-subtle",
                        )}
                      >
                        {label}
                      </li>
                    );
                  })}
                </ol>
              ) : null}

              {errorMessage ? (
                <div
                  role="alert"
                  className="mb-5 rounded-lg border border-error/40 bg-canvas px-4 py-3 text-sm text-error"
                >
                  {errorMessage}
                </div>
              ) : null}

              {step === "email" ? (
                <form onSubmit={handleRequestOtp} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="bijakloka-delete-email"
                      className="block text-sm font-medium text-ink"
                    >
                      {copy.optionB.form.emailLabel}
                    </label>
                    <input
                      id="bijakloka-delete-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={copy.optionB.form.emailPlaceholder}
                      className="mt-2 w-full rounded-lg border border-control bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    />
                    <p className="mt-2 text-xs leading-relaxed text-ink-subtle">
                      {copy.optionB.form.emailHelper}
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {isBusy
                      ? copy.optionB.form.sendingOtpButton
                      : copy.optionB.form.sendOtpButton}
                  </button>
                </form>
              ) : null}

              {step === "otp" ? (
                <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
                  <p className="rounded-lg border border-hairline bg-surface-muted px-4 py-3 text-sm leading-relaxed text-ink-muted">
                    {copy.optionB.form.otpSentNotice}
                  </p>

                  <div>
                    <label
                      htmlFor="bijakloka-delete-otp"
                      className="block text-sm font-medium text-ink"
                    >
                      {copy.optionB.form.otpLabel}
                    </label>
                    <input
                      id="bijakloka-delete-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otp}
                      onChange={(event) =>
                        setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder={copy.optionB.form.otpPlaceholder}
                      className="mt-2 w-full max-w-xs rounded-lg border border-control bg-surface px-3.5 py-2.5 font-mono text-base tracking-[0.2em] text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {isBusy
                        ? copy.optionB.form.verifyingOtpButton
                        : copy.optionB.form.verifyOtpButton}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={handleResendOtp}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted disabled:opacity-60"
                    >
                      {copy.optionB.form.resendOtpButton}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setErrorMessage(null);
                        setOtp("");
                        setStep("email");
                      }}
                      className="inline-flex min-h-11 items-center justify-center px-2 text-sm font-medium text-ink-muted underline decoration-hairline underline-offset-4 transition-colors hover:text-ink"
                    >
                      {copy.optionB.form.changeEmailButton}
                    </button>
                  </div>
                </form>
              ) : null}

              {step === "confirm" ? (
                <form
                  onSubmit={handleConfirmDelete}
                  className="space-y-4"
                  noValidate
                >
                  <p className="text-sm text-ink-muted">
                    {copy.optionB.form.verifiedBannerPrefix}{" "}
                    <span className="font-mono font-medium text-ink">
                      {email.trim().toLowerCase()}
                    </span>
                  </p>

                  <div>
                    <label
                      htmlFor="bijakloka-delete-confirm"
                      className="block text-sm font-medium text-ink"
                    >
                      {copy.optionB.form.confirmLabel}
                    </label>
                    <input
                      id="bijakloka-delete-confirm"
                      type="text"
                      autoComplete="off"
                      value={confirmInput}
                      onChange={(event) => setConfirmInput(event.target.value)}
                      placeholder={copy.optionB.form.confirmPlaceholder}
                      className="mt-2 w-full max-w-xs rounded-lg border border-control bg-surface px-3.5 py-2.5 font-mono text-base text-ink placeholder:text-ink-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={!canConfirmDelete}
                      className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-error px-5 py-2.5 text-sm font-medium text-canvas transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                    >
                      {isBusy
                        ? copy.optionB.form.deletingButton
                        : copy.optionB.form.deleteButton}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={handleCancelVerifiedSession}
                      className="inline-flex min-h-11 items-center justify-center rounded-lg border border-control bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted"
                    >
                      {copy.optionB.form.cancelButton}
                    </button>
                  </div>
                </form>
              ) : null}

              {step === "done" ? (
                <div role="status" className="flex items-start gap-3">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 h-5 w-5 shrink-0 text-whatsapp"
                  />
                  <div>
                    <h3 className="text-base font-medium text-ink">
                      {copy.optionB.form.doneTitle}
                    </h3>
                    <p className="mt-2 max-w-[60ch] text-sm leading-[1.7] text-ink-muted">
                      {copy.optionB.form.doneBody}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <p className="mt-5 max-w-[64ch] text-xs leading-[1.7] text-ink-subtle">
            {copy.optionB.guestTrialNote}
          </p>

          <div className="mt-8 rounded-lg border border-hairline bg-surface-muted p-5 sm:p-6">
            <h3 className="text-sm font-medium text-ink">
              {copy.optionB.deletionScopeTitle}
            </h3>
            <p className="mt-2 max-w-[62ch] text-sm leading-[1.7] text-ink-muted">
              {copy.optionB.deletionScopeLead}
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-[1.65] text-ink-muted">
              {copy.optionB.deletionScopeItems.map((item) => (
                <li key={item} className="max-w-[60ch]">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-[1.7] text-ink-subtle">
              {copy.optionB.statutoryRetentionNote}
            </p>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="delete-support-heading"
        className="border-t border-hairline py-10 sm:py-12"
      >
        <Container>
          <h2
            id="delete-support-heading"
            className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle"
          >
            {copy.optionB.alternativeSupport.title}
          </h2>
          <p className="mt-3 max-w-[64ch] text-sm leading-[1.7] text-ink-muted">
            {copy.optionB.alternativeSupport.body}
          </p>
          <div className="mt-3">
            <a
              href={mailtoHref}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink underline decoration-hairline underline-offset-4 transition-colors hover:decoration-ink"
            >
              <span>{copy.optionB.alternativeSupport.emailLinkLabel}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </Container>
      </section>
    </>
  );
}
