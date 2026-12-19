import type { Locale } from "@/i18n/config";

export const BIJAKLOKA_COMPLIANCE = {
  appName: "BijakLoka",
  operatorName: "MK VENTURE MAKER SOLUTION",
  ssmNumber: "202203284524 (CA0356505-U)",
  businessType: {
    ms: "Pemilikan Tunggal",
    en: "Sole Proprietorship",
  },
  address: "BATU 13, JALAN SINTOK, 06010 CHANGLUN, KEDAH",
  supportEmail: "support@khaispace.com",
  policyVersion: "2026-12-pdpa-v1",
  effectiveDate: {
    ms: "20 Disember 2026",
    en: "20 December 2026",
  },
  dpoContact: {
    ms: "Hubungi pegawai pematuhan privasi di support@khaispace.com",
    en: "Contact our privacy compliance lead at support@khaispace.com",
  },
  deletionEmailSubject: {
    ms: "Permohonan Padam Akaun BijakLoka",
    en: "BijakLoka Account Deletion Request",
  },
  confirmKeyword: "PADAM",
  privacyPath: "/bijakloka/privacy",
  deleteAccountPath: "/bijakloka/delete-account",
} as const;

export function buildBijaklokaDeletionMailto(locale: Locale): string {
  const subject = BIJAKLOKA_COMPLIANCE.deletionEmailSubject[locale];
  return `mailto:${BIJAKLOKA_COMPLIANCE.supportEmail}?subject=${encodeURIComponent(subject)}`;
}
