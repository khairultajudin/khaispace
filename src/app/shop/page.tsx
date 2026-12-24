import type { Metadata } from "next";
import { ShopContent } from "@/components/shop/shop-content";
import { shopEn } from "@/i18n/dictionaries/shop";

export const metadata: Metadata = {
  title: "Shop",
  description: shopEn.meta.shop.description,
  alternates: { canonical: "/shop" },
  openGraph: { title: shopEn.meta.shop.title, description: shopEn.meta.shop.description, url: "/shop", images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: shopEn.meta.shop.title }] },
};

export default function ShopPage() {
  return <ShopContent />;
}
