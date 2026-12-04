import type { Metadata } from "next";
import { StartProjectContent } from "@/components/sections/start-project-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "Start a Project",
  description: enDictionary.meta.startProject.description,
  alternates: { canonical: "/start-a-project" },
  openGraph: {
    title: enDictionary.meta.startProject.title,
    description: enDictionary.meta.startProject.description,
    url: "/start-a-project",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: enDictionary.meta.startProject.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: enDictionary.meta.startProject.title,
    description: enDictionary.meta.startProject.description,
    images: ["/images/og-default.png"],
  },
};

export default function StartAProjectPage() {
  return <StartProjectContent />;
}
