"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useLocale } from "@/components/layout/locale-provider";
import { useCart } from "@/components/shop/cart-provider";
import { useShopCopy } from "@/components/shop/use-shop-copy";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";
import { CTA_ROUTE } from "@/lib/routes";

export function SiteHeader() {
  const { dict } = useLocale();
  const pathname = usePathname();
  const { copy: shopCopy } = useShopCopy();
  const { count } = useCart();

  return (
    <header className="border-b border-hairline bg-canvas">
      <Container className="flex min-h-16 flex-wrap items-center justify-between gap-x-2 gap-y-0 py-2 sm:gap-6">
        <Link
          href="/"
          aria-label="KhaiSpace"
          className="inline-flex min-h-11 shrink-0 items-center"
        >
          <Image
            src="/images/khaispace-wordmark-header.png"
            alt="KhaiSpace"
            width={600}
            height={201}
            priority
            className="h-6 w-auto sm:h-7"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-6">
          <nav
            aria-label={dict.nav.primaryAriaLabel}
            className="flex items-center gap-2.5 sm:gap-6"
          >
            <Link
              href="/shop"
              aria-current={pathname === "/shop" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center text-[13px] font-medium whitespace-nowrap transition-colors sm:text-sm",
                pathname === "/shop"
                  ? "text-ink underline decoration-ink underline-offset-4"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {shopCopy.nav.shop}
            </Link>
            {count > 0 ? (
              <Link
                href="/checkout"
                aria-label={`${shopCopy.nav.cart}: ${count}`}
                aria-current={pathname === "/checkout" ? "page" : undefined}
                className="inline-flex min-h-11 items-center gap-1 text-[13px] font-medium whitespace-nowrap text-shop-dark sm:text-sm"
              >
                {shopCopy.nav.cart}
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-shop px-1.5 text-xs text-white">
                  {count}
                </span>
              </Link>
            ) : null}
            <Link
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center text-[13px] font-medium whitespace-nowrap transition-colors sm:text-sm",
                pathname === "/about"
                  ? "text-ink underline decoration-ink underline-offset-4"
                  : "text-ink-muted hover:text-ink",
              )}
            >
              {dict.nav.links.about}
            </Link>
            <Link
              href={CTA_ROUTE}
              aria-label={dict.nav.ctaLabel}
              aria-current={pathname === CTA_ROUTE ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center text-[13px] font-medium whitespace-nowrap transition-colors sm:text-sm",
                pathname === CTA_ROUTE
                  ? "text-ink underline decoration-ink underline-offset-4"
                  : "text-ink hover:underline hover:decoration-ink hover:underline-offset-4",
              )}
            >
              <span className="min-[420px]:hidden" aria-hidden="true">
                {dict.nav.ctaShortLabel}
              </span>
              <span className="hidden min-[420px]:inline">
                {dict.nav.ctaLabel}
              </span>
            </Link>
          </nav>

          <LanguageSwitcher />
        </div>
      </Container>
    </header>
  );
}
