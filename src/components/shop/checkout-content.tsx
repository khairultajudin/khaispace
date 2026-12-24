"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/components/shop/cart-provider";
import { useShopCopy } from "@/components/shop/use-shop-copy";
import { useShopMetadata } from "@/components/shop/use-shop-metadata";
import { cn } from "@/lib/cn";
import { fetchProducts, submitCheckout } from "@/lib/shop/api";
import { estimateTotals, formatRM, isTrustedBillplzUrl } from "@/lib/shop/cart";
import type { ShippingRegion, ShopProduct } from "@/lib/shop/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Field = "name" | "email" | "phone" | "address";

function Input({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckoutContent() {
  const { copy, locale } = useShopCopy();
  const router = useRouter();
  const { lines, ready, setQty, remove, clear } = useCart();
  const [products, setProducts] = useState<ShopProduct[] | null>(null);
  const [region, setRegion] = useState<ShippingRegion>("peninsular");
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useShopMetadata(copy.meta.checkout.title, copy.meta.checkout.description);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchProducts(ctrl.signal)
      .then(setProducts)
      .catch(() => setProducts([]));
    return () => ctrl.abort();
  }, []);

  const rows = useMemo(
    () =>
      lines.map((line) => {
        const product = products?.find((p) => p.id === line.productId) ?? null;
        return { line, product, valid: product !== null && product.checkout };
      }),
    [lines, products],
  );
  const totals = useMemo(() => estimateTotals(lines, products ?? [], region), [lines, products, region]);
  const hasInvalid = products !== null && rows.some((r) => !r.valid);

  function validate(): boolean {
    const next: Partial<Record<Field, string>> = {};
    if (form.name.trim().length < 2) next.name = copy.checkout.errors.required;
    if (!EMAIL.test(form.email.trim())) next.email = copy.checkout.errors.email;
    if (form.phone.replace(/[^\d]/g, "").length < 9) next.phone = copy.checkout.errors.phone;
    if (form.address.trim().length < 10) next.address = copy.checkout.errors.address;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner(null);
    if (!validate() || hasInvalid || lines.length === 0) {
      if (hasInvalid) setBanner(copy.checkout.errors.cartInvalid);
      return;
    }
    setBusy(true);
    const result = await submitCheckout({
      locale,
      customer: { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() },
      shippingRegion: region,
      shippingAddress: form.address.trim(),
      lines,
    });
    if (result.ok) {
      if (result.mock) {
        clear();
        const url = new URL(result.statusUrl, window.location.origin);
        router.push(`${url.pathname}${url.search}&mock=1`);
        return;
      }
      if (isTrustedBillplzUrl(result.billplzUrl)) {
        clear();
        window.location.assign(result.billplzUrl);
        return;
      }
      setBusy(false);
      setBanner(copy.checkout.errors.unavailable);
      return;
    }
    setBusy(false);
    if (result.kind === "validation") {
      const next: Partial<Record<Field, string>> = {};
      let cartIssue = false;
      for (const issue of result.issues) {
        if (issue.field === "customer.name") next.name = copy.checkout.errors.required;
        else if (issue.field === "customer.email") next.email = copy.checkout.errors.email;
        else if (issue.field === "customer.phone") next.phone = copy.checkout.errors.phone;
        else if (issue.field === "shippingAddress") next.address = copy.checkout.errors.address;
        else cartIssue = true;
      }
      setErrors(next);
      setBanner(cartIssue ? copy.checkout.errors.cartInvalid : copy.checkout.errors.generic);
    } else if (result.kind === "network") setBanner(copy.checkout.errors.network);
    else if (result.kind === "unavailable") setBanner(copy.checkout.errors.unavailable);
    else setBanner(copy.checkout.errors.generic);
  }

  const inputCls = (f: Field) =>
    cn("min-h-11 w-full rounded-lg border bg-white px-3 text-base", errors[f] ? "border-error" : "border-slate-400");

  return (
    <div className="shop-theme flex-1 bg-shop-bg text-shop-text">
      <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <h1 className="font-display text-[30px] font-extrabold sm:text-[40px]">{copy.checkout.headline}</h1>

        {!ready ? null : lines.length === 0 ? (
          <div className="mt-8">
            <p className="text-lg">{copy.checkout.empty}</p>
            <Link href="/shop" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-shop px-5 text-sm font-semibold text-white hover:bg-shop-dark">
              {copy.checkout.backToShop}
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="min-w-0">
              <section aria-labelledby="co-items" className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 id="co-items" className="font-display text-lg font-bold">{copy.checkout.yourOrder}</h2>
                <ul className="mt-4 divide-y divide-slate-200">
                  {rows.map(({ line, product, valid }) => {
                    const name = product ? (locale === "ms" ? product.name.ms : product.name.en) : line.productId.toUpperCase();
                    return (
                      <li key={line.key} className="flex gap-4 py-4">
                        {product?.image ? (
                          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-shop-bg">
                            <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                          </div>
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{name}</p>
                          <ul className="mt-1 text-sm text-slate-600">
                            {product?.options.map((g) => {
                              const opt = g.options.find((o) => o.value === line.options[g.key]);
                              if (!opt) return null;
                              return (
                                <li key={g.key}>
                                  {locale === "ms" ? g.labelMs : g.labelEn}: {locale === "ms" ? opt.labelMs : opt.labelEn}
                                </li>
                              );
                            })}
                            {line.customText ? <li>&ldquo;{line.customText}&rdquo;</li> : null}
                          </ul>
                          {!valid && products !== null ? <p role="alert" className="mt-1 text-sm font-medium text-error">{copy.checkout.unavailableLine}</p> : null}
                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <label className="text-sm" htmlFor={`q-${line.key}`}>{copy.checkout.qty}</label>
                            <input
                              id={`q-${line.key}`}
                              type="number"
                              min={1}
                              max={20}
                              value={line.quantity}
                              onChange={(e) => setQty(line.key, Math.trunc(Number(e.target.value) || 1))}
                              className="min-h-11 w-20 rounded-lg border border-slate-400 px-2"
                            />
                            <button type="button" onClick={() => remove(line.key)} className="min-h-11 px-2 text-sm font-medium text-error underline">
                              {copy.checkout.remove}
                            </button>
                          </div>
                        </div>
                        {valid && product?.pricing.amountSen != null ? (
                          <p className="shrink-0 font-mono text-sm font-medium">{formatRM(product.pricing.amountSen * line.quantity)}</p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section aria-labelledby="co-details" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
                <h2 id="co-details" className="font-display text-lg font-bold">{copy.checkout.details}</h2>
                <Input id="co-name" label={copy.checkout.name} error={errors.name}>
                  <input id="co-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "co-name-error" : undefined} />
                </Input>
                <Input id="co-email" label={copy.checkout.email} error={errors.email}>
                  <input id="co-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "co-email-error" : undefined} />
                </Input>
                <Input id="co-phone" label={copy.checkout.phone} hint={copy.checkout.phoneHint} error={errors.phone}>
                  <input id="co-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls("phone")} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "co-phone-error co-phone-hint" : "co-phone-hint"} />
                </Input>
                <Input id="co-address" label={copy.checkout.address} hint={copy.checkout.addressHint} error={errors.address}>
                  <textarea id="co-address" rows={3} autoComplete="street-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={cn(inputCls("address"), "py-2")} aria-invalid={!!errors.address} aria-describedby={errors.address ? "co-address-error co-address-hint" : "co-address-hint"} />
                </Input>

                <fieldset className="mt-5">
                  <legend className="text-sm font-semibold">{copy.checkout.region}</legend>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    {(["peninsular", "east_malaysia"] as const).map((r) => (
                      <label key={r} className={cn("flex min-h-11 flex-1 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-shop", region === r ? "border-shop bg-shop/10 font-semibold" : "border-slate-300 bg-white")}>
                        <input type="radio" name="region" value={r} checked={region === r} onChange={() => setRegion(r)} className="accent-shop" />
                        {copy.checkout.regions[r]}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </section>
            </div>

            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-6" aria-labelledby="co-total">
              <h2 id="co-total" className="font-display text-lg font-bold">{copy.checkout.total}</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt>{copy.checkout.subtotal}</dt><dd className="font-mono">{formatRM(totals.subtotalSen)}</dd></div>
                <div className="flex justify-between"><dt>{copy.checkout.shipping}</dt><dd className="font-mono">{formatRM(totals.shippingSen)}</dd></div>
                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold"><dt>{copy.checkout.total}</dt><dd className="font-mono">{formatRM(totals.amountSen)}</dd></div>
              </dl>
              <p className="mt-3 text-xs text-slate-600">{copy.checkout.estimateNote}</p>
              {banner ? <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-error">{banner}</p> : null}
              <button
                type="submit"
                disabled={busy || hasInvalid}
                className="mt-5 min-h-12 w-full rounded-lg bg-shop px-5 text-base font-semibold text-white transition-colors hover:bg-shop-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? copy.checkout.paying : copy.checkout.pay}
              </button>
              <p className="mt-3 text-xs text-slate-600">{copy.checkout.payNote}</p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
