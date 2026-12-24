"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/shop/cart-provider";
import { ProductCard } from "@/components/shop/product-card";
import { fill, useShopCopy } from "@/components/shop/use-shop-copy";
import { useShopMetadata } from "@/components/shop/use-shop-metadata";
import { fetchProducts } from "@/lib/shop/api";
import type { ShopProduct } from "@/lib/shop/types";

export function ShopContent() {
  const { copy } = useShopCopy();
  const { count } = useCart();
  const [products, setProducts] = useState<ShopProduct[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useShopMetadata(copy.meta.shop.title, copy.meta.shop.description);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchProducts(ctrl.signal)
      .then(setProducts)
      .catch((e: unknown) => {
        if ((e as { name?: string })?.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [attempt]);

  return (
    <div className="shop-theme flex-1 bg-shop-bg pb-24 text-shop-text">
      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="font-mono text-xs font-medium tracking-[0.08em] text-shop-dark uppercase">{copy.shop.eyebrow}</p>
        <h1 className="font-display mt-3 max-w-[22ch] text-[32px] leading-[1.15] font-extrabold text-balance sm:text-[44px]">{copy.shop.headline}</h1>
        <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-slate-700">{copy.shop.lead}</p>
        <p className="mt-3 text-sm text-slate-600">
          {copy.shop.shippingNote} {copy.shop.stripNote}
        </p>

        {products === null && !failed ? <p role="status" className="mt-10 text-slate-700">{copy.shop.loading}</p> : null}
        {failed ? (
          <div role="alert" className="mt-10 rounded-xl border border-red-300 bg-white p-5">
            <p className="font-medium text-error">{copy.shop.loadError}</p>
            <button type="button" onClick={() => {
                setFailed(false);
                setAttempt((n) => n + 1);
              }} className="mt-3 min-h-11 rounded-lg border border-shop px-4 text-sm font-semibold text-shop-dark">
              {copy.shop.retry}
            </button>
          </div>
        ) : null}

        {products ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : null}
      </div>

      {count > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <p className="font-medium" aria-live="polite">{fill(copy.shop.cartBar, { n: count })}</p>
            <Link href="/checkout" className="inline-flex min-h-11 items-center rounded-lg bg-shop px-5 text-sm font-semibold text-white hover:bg-shop-dark">
              {copy.shop.goCheckout}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
