"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useCart } from "@/components/shop/cart-provider";
import { fill, useShopCopy } from "@/components/shop/use-shop-copy";
import { cn } from "@/lib/cn";
import { formatRM } from "@/lib/shop/cart";
import type { ShopOptionGroup, ShopProduct } from "@/lib/shop/types";

const COLOUR_GROUPS = ["base_colour", "text_colour"] as const;

function OptionGroup({
  group,
  value,
  onChange,
  locale,
  idPrefix,
}: {
  group: ShopOptionGroup;
  value: string | undefined;
  onChange: (v: string) => void;
  locale: "en" | "ms";
  idPrefix: string;
}) {
  const label = locale === "ms" ? group.labelMs : group.labelEn;
  const hasSwatches = group.options.every((o) => o.swatch);
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold text-shop-text">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {group.options.map((opt) => {
          const optLabel = locale === "ms" ? opt.labelMs : opt.labelEn;
          const selected = value === opt.value;
          const id = `${idPrefix}-${group.key}-${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-shop",
                selected ? "border-shop bg-shop/10 font-semibold text-shop-text" : "border-slate-300 bg-white text-slate-700 hover:border-shop",
              )}
            >
              <input
                id={id}
                type="radio"
                name={`${idPrefix}-${group.key}`}
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              {hasSwatches && opt.swatch ? (
                <span aria-hidden="true" className="inline-block size-5 rounded-full border border-slate-400" style={{ backgroundColor: opt.swatch }} />
              ) : null}
              <span>{optLabel}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function ProductCard({ product }: { product: ShopProduct }) {
  const { copy, locale } = useShopCopy();
  const { add } = useCart();
  const [options, setOptions] = useState<Record<string, string>>({});
  const [customText, setCustomText] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [imageIndex, setImageIndex] = useState(0);

  const name = locale === "ms" ? product.name.ms : product.name.en;
  const id = `p-${product.id}`;
  const clash = COLOUR_GROUPS.every((k) => options[k]) && options.base_colour === options.text_colour;
  const allChosen = product.options.every((g) => options[g.key]);
  const textOk = product.customTextMax === 0 || customText.trim().length > 0;
  const image = product.images[imageIndex] ?? product.image;

  const priceLabel = useMemo(
    () => (product.pricing.amountSen !== null ? formatRM(product.pricing.amountSen) : null),
    [product.pricing.amountSen],
  );

  function onAdd() {
    if (!allChosen || !textOk) {
      setMessage({ kind: "error", text: copy.shop.chooseAll });
      return;
    }
    if (clash) {
      setMessage({ kind: "error", text: copy.shop.colourClash });
      return;
    }
    add({ productId: product.id, quantity, options, customText: product.customTextMax > 0 ? customText.trim() : null });
    setMessage({ kind: "ok", text: copy.shop.added });
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-labelledby={`${id}-name`}>
      {image ? (
        <div className="relative aspect-[4/3] bg-shop-bg">
          <Image src={image} alt={name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      ) : null}
      {product.images.length > 1 ? (
        <div className="flex gap-2 px-5 pt-3" role="group" aria-label={name}>
          {product.images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setImageIndex(i)}
              aria-pressed={i === imageIndex}
              aria-label={`${name} ${i + 1}`}
              className={cn("relative size-12 overflow-hidden rounded-md border", i === imageIndex ? "border-shop ring-2 ring-shop" : "border-slate-300")}
            >
              <Image src={src} alt="" fill sizes="48px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <h2 id={`${id}-name`} className="font-display text-xl font-bold text-shop-text">
          {name}
        </h2>
        <p className="mt-1 font-mono text-sm text-slate-600">
          {product.checkout && priceLabel ? priceLabel : `${priceLabel ?? ""} ${copy.shop.perGram}`.trim()}
        </p>

        {product.checkout ? (
          <div className="mt-2">
            {product.options.map((g) => (
              <OptionGroup
                key={g.key}
                group={g}
                value={options[g.key]}
                locale={locale}
                idPrefix={id}
                onChange={(v) => {
                  setOptions((o) => ({ ...o, [g.key]: v }));
                  setMessage(null);
                }}
              />
            ))}

            {product.customTextMax > 0 ? (
              <div className="mt-4">
                <label htmlFor={`${id}-text`} className="text-sm font-semibold text-shop-text">
                  {copy.shop.customText}
                </label>
                <input
                  id={`${id}-text`}
                  type="text"
                  value={customText}
                  maxLength={product.customTextMax}
                  onChange={(e) => {
                    setCustomText(e.target.value);
                    setMessage(null);
                  }}
                  aria-describedby={`${id}-text-hint`}
                  className="mt-2 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3 text-base text-shop-text"
                />
                <p id={`${id}-text-hint`} className="mt-1 text-xs text-slate-600">
                  {fill(copy.shop.customTextHint, { max: product.customTextMax })} · {fill(copy.shop.charsLeft, { n: product.customTextMax - customText.length })}
                </p>
              </div>
            ) : null}

            {clash ? (
              <p role="alert" className="mt-3 text-sm font-medium text-error">
                {copy.shop.colourClash}
              </p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor={`${id}-qty`} className="block text-sm font-semibold text-shop-text">
                  {copy.shop.quantity}
                </label>
                <input
                  id={`${id}-qty`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(20, Math.max(1, Math.trunc(Number(e.target.value) || 1))))}
                  className="mt-2 min-h-11 w-24 rounded-lg border border-slate-400 bg-white px-3 text-base"
                />
              </div>
              <button
                type="button"
                onClick={onAdd}
                className="min-h-11 rounded-lg bg-shop px-5 text-sm font-semibold text-white transition-colors hover:bg-shop-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shop"
              >
                {copy.shop.addToCart}
              </button>
            </div>
            <p role="status" aria-live="polite" className={cn("mt-2 min-h-5 text-sm font-medium", message?.kind === "error" ? "text-error" : "text-green-800")}>
              {message?.text ?? ""}
            </p>
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-sm text-slate-700">{copy.shop.quoteNote}</p>
            {product.cta ? (
              <a
                href={locale === "ms" ? product.cta.urlMs : product.cta.urlEn}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-5 text-sm font-semibold text-shop-text transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shop"
              >
                {copy.shop.quoteCta}
              </a>
            ) : null}
          </div>
        )}
      </div>
    </article>
  );
}
