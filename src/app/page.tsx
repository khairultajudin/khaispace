import type { Metadata } from "next";
import { HomeContent } from "@/components/sections/home-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: {
    absolute: enDictionary.meta.home.title,
  },
  description: enDictionary.meta.home.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeContent />;
}
