import type { Metadata } from "next";
import { BijaklokaDeleteAccountContent } from "@/components/sections/bijakloka-delete-account-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "Delete BijakLoka Account & Data",
  description: enDictionary.meta.bijaklokaDeleteAccount.description,
  alternates: { canonical: "/bijakloka/delete-account" },
  openGraph: {
    title: enDictionary.meta.bijaklokaDeleteAccount.title,
    description: enDictionary.meta.bijaklokaDeleteAccount.description,
    url: "/bijakloka/delete-account",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: enDictionary.meta.bijaklokaDeleteAccount.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: enDictionary.meta.bijaklokaDeleteAccount.title,
    description: enDictionary.meta.bijaklokaDeleteAccount.description,
    images: ["/images/og-default.png"],
  },
};

export default function BijaklokaDeleteAccountPage() {
  return <BijaklokaDeleteAccountContent />;
}
