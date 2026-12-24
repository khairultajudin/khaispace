"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useShopCopy } from "@/components/shop/use-shop-copy";
import { useShopMetadata } from "@/components/shop/use-shop-metadata";
import { cn } from "@/lib/cn";
import { fetchOrder } from "@/lib/shop/api";
import { formatRM } from "@/lib/shop/cart";
import type { OrderStatusView } from "@/lib/shop/types";
import { siteConfig } from "@/lib/site";

const POLL_MS = 4000;
const POLL_MAX_MS = 10 * 60 * 1000;

type View = { kind: "loading" } | { kind: "missing" } | { kind: "error" } | { kind: "ok"; order: OrderStatusView };

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;
const readServerSearch = () => "";

export function OrderStatusContent() {
  const { copy, locale } = useShopCopy();
  const search = useSyncExternalStore(noopSubscribe, readSearch, readServerSearch);
  const { order, token, mock } = useMemo(() => {
    const q = new URLSearchParams(search);
    return { order: q.get("order") ?? "", token: q.get("t") ?? "", mock: q.get("mock") === "1" };
  }, [search]);
  const [fetched, setFetched] = useState<View>({ kind: "loading" });
  const [refresh, setRefresh] = useState(0);
  useShopMetadata(copy.meta.orderStatus.title, copy.meta.orderStatus.description);

  useEffect(() => {
    if (!order || !token) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();
    async function run() {
      const result = await fetchOrder(order, token);
      if (cancelled) return;
      if (result.state === "not_found") return setFetched({ kind: "missing" });
      if (result.state === "error") return setFetched({ kind: "error" });
      setFetched({ kind: "ok", order: result.order });
      if (result.order.status === "pending_payment" && Date.now() - startedAt < POLL_MAX_MS) {
        timer = setTimeout(() => void run(), POLL_MS);
      }
    }
    void run();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [order, token, refresh]);

  const view: View = !order || !token ? { kind: "missing" } : fetched;

  return (
    <div className="shop-theme flex-1 bg-shop-bg text-shop-text">
      <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="font-display text-[30px] font-extrabold sm:text-[40px]">{copy.order.headline}</h1>
        {mock ? <p role="note" className="mt-4 rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm font-medium text-amber-900">{copy.order.testBanner}</p> : null}

        {view.kind === "loading" ? <p role="status" className="mt-8">{copy.order.loading}</p> : null}
        {view.kind === "missing" ? (
          <div role="alert" className="mt-8">
            <p>{copy.order.notFound}</p>
            <Link href="/shop" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-shop px-5 text-sm font-semibold text-white hover:bg-shop-dark">{copy.order.backToShop}</Link>
          </div>
        ) : null}
        {view.kind === "error" ? (
          <div role="alert" className="mt-8">
            <p>{copy.order.loadError}</p>
            <button type="button" onClick={() => {
                setFetched({ kind: "loading" });
                setRefresh((n) => n + 1);
              }} className="mt-4 min-h-11 rounded-lg border border-shop px-4 text-sm font-semibold text-shop-dark">{copy.order.refresh}</button>
          </div>
        ) : null}

        {view.kind === "ok" ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-600">{copy.order.orderNo}</p>
            <p className="font-mono text-lg font-medium">{view.order.orderNumber}</p>

            <div className="mt-5" role="status" aria-live="polite">
              <span
                className={cn(
                  "inline-flex rounded-full px-3 py-1 text-sm font-semibold",
                  view.order.status === "paid" && "bg-green-100 text-green-900",
                  view.order.status === "pending_payment" && "bg-amber-100 text-amber-900",
                  (view.order.status === "failed" || view.order.status === "cancelled") && "bg-red-100 text-red-900",
                  view.order.status === "awaiting_quote" && "bg-slate-100 text-slate-800",
                )}
              >
                {copy.order.status[view.order.status]}
              </span>
              <p className="mt-2 text-sm text-slate-700">{copy.order.statusNote[view.order.status]}</p>
              {view.order.paidAt ? (
                <p className="mt-1 text-xs text-slate-600">
                  {copy.order.paidAt} {new Date(view.order.paidAt).toLocaleString(locale === "ms" ? "ms-MY" : "en-MY")}
                </p>
              ) : null}
            </div>

            <h2 className="font-display mt-6 text-lg font-bold">{copy.order.items}</h2>
            <ul className="mt-2 divide-y divide-slate-200">
              {view.order.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                  <div>
                    <p className="font-semibold">{it.title} <span className="font-normal text-slate-600">× {it.quantity}</span></p>
                    {it.variant ? (
                      <ul className="text-slate-600">
                        {Object.entries(it.variant).map(([k, v]) => (
                          <li key={k}>{locale === "ms" ? v.group_ms : v.group_en}: {locale === "ms" ? v.ms : v.en}</li>
                        ))}
                      </ul>
                    ) : null}
                    {it.customText ? <p className="text-slate-600">{copy.order.custom}: &ldquo;{it.customText}&rdquo;</p> : null}
                  </div>
                  <p className="font-mono">{formatRM(it.lineTotalSen)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between"><dt>{copy.order.subtotal}</dt><dd className="font-mono">{formatRM(view.order.subtotalSen)}</dd></div>
              <div className="flex justify-between"><dt>{copy.order.shipping}</dt><dd className="font-mono">{formatRM(view.order.shippingSen)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>{copy.order.total}</dt><dd className="font-mono">{formatRM(view.order.amountSen)}</dd></div>
            </dl>

            <p className="mt-5 text-xs text-slate-600">{copy.order.keepLink}</p>
            <p className="mt-2 text-xs text-slate-600">
              {copy.order.help}{" "}
              <a href={`https://wa.me/${siteConfig.whatsappE164}`} target="_blank" rel="noopener noreferrer" className="font-medium text-shop-dark underline">
                WhatsApp
              </a>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
