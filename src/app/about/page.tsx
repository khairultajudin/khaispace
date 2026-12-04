import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/about-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "About",
  description: enDictionary.meta.about.description,
  alternates: { canonical: "/about" },
  openGraph: {
    title: enDictionary.meta.about.title,
    description: enDictionary.meta.about.description,
    url: "/about",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: enDictionary.meta.about.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: enDictionary.meta.about.title,
    description: enDictionary.meta.about.description,
    images: ["/images/og-default.png"],
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
