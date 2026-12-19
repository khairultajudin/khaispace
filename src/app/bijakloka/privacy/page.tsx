import type { Metadata } from "next";
import { BijaklokaPrivacyContent } from "@/components/sections/bijakloka-privacy-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "BijakLoka Privacy Policy",
  description: enDictionary.meta.bijaklokaPrivacy.description,
  alternates: { canonical: "/bijakloka/privacy" },
  openGraph: {
    title: enDictionary.meta.bijaklokaPrivacy.title,
    description: enDictionary.meta.bijaklokaPrivacy.description,
    url: "/bijakloka/privacy",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: enDictionary.meta.bijaklokaPrivacy.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: enDictionary.meta.bijaklokaPrivacy.title,
    description: enDictionary.meta.bijaklokaPrivacy.description,
    images: ["/images/og-default.png"],
  },
};

export default function BijaklokaPrivacyPage() {
  return <BijaklokaPrivacyContent />;
}
