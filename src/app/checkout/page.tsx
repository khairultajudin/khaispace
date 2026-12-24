import type { Metadata } from "next";
import { CheckoutContent } from "@/components/shop/checkout-content";
import { shopEn } from "@/i18n/dictionaries/shop";

export const metadata: Metadata = {
  title: "Checkout",
  description: shopEn.meta.checkout.description,
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <CheckoutContent />;
}
