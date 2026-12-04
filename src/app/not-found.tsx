import type { Metadata } from "next";
import { NotFoundContent } from "@/components/sections/not-found-content";
import { enDictionary } from "@/i18n/dictionaries/en";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: enDictionary.common.notFound.description,
};

export default function NotFound() {
  return <NotFoundContent />;
}
