import type { Metadata } from "next";
import { StartProjectContent } from "@/components/sections/start-project-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "Start a Project",
  description: enDictionary.meta.startProject.description,
  alternates: { canonical: "/start-a-project" },
};

export default function StartAProjectPage() {
  return <StartProjectContent />;
}
