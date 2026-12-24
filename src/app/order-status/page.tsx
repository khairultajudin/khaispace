import type { Metadata } from "next";
import { OrderStatusContent } from "@/components/shop/order-status-content";
import { shopEn } from "@/i18n/dictionaries/shop";

export const metadata: Metadata = {
  title: "Order status",
  description: shopEn.meta.orderStatus.description,
  robots: { index: false, follow: false },
  // The status link carries a secret token: never leak it through the Referer header.
  referrer: "no-referrer",
};

export default function OrderStatusPage() {
  return <OrderStatusContent />;
}
