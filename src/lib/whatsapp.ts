import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import type { WorkTypeId } from "@/i18n/types";
import { siteConfig } from "@/lib/site";

export type QuickProjectDraft = {
  workType: WorkTypeId;
  name?: string;
  note: string;
};

/**
 * Builds a verified WhatsApp URL using ONLY the verified Khai Space channel.
 * - Without a pre-filled message: returns the verified business short link.
 * - With a message: uses wa.me/<verified-e164>?text=<encoded>.
 */
export function buildWhatsAppUrl(message?: string): string {
  const trimmed = message?.trim();
  if (!trimmed) {
    return siteConfig.whatsappUrl;
  }
  return `https://wa.me/${siteConfig.whatsappE164}?text=${encodeURIComponent(trimmed)}`;
}

export function buildQuickProjectMessage(
  draft: QuickProjectDraft,
  locale: Locale,
): string {
  const dict = getDictionary(locale);
  const t = dict.startProject.whatsappTemplate;
  const workLabel = dict.startProject.workTypes[draft.workType].label;
  const cleanName = draft.name?.trim();
  const cleanNote = draft.note.trim();

  const lines = [t.greeting, "", `${t.workTypePrefix} ${workLabel}`];

  if (cleanName) {
    lines.push(`${t.namePrefix} ${cleanName}`);
  }

  lines.push("", t.notePrefix, cleanNote || t.emptyNoteFallback);

  return lines.join("\n");
}
