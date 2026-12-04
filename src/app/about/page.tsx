import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/about-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "About",
  description: enDictionary.meta.about.description,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <AboutContent />;
}
