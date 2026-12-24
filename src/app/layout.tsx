import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { CartProvider } from "@/components/shop/cart-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SkipLink } from "@/components/layout/skip-link";
import { enDictionary } from "@/i18n/dictionaries/en";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: enDictionary.meta.home.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: enDictionary.meta.home.description,
  manifest: "/site.webmanifest",
  openGraph: {
    title: enDictionary.meta.home.title,
    description: enDictionary.meta.home.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_US",
    alternateLocale: ["ms_MY"],
    type: "website",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: enDictionary.meta.home.title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: enDictionary.meta.home.title,
    description: enDictionary.meta.home.description,
    images: ["/images/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/images/khaispace-icon-512.png`,
  description: siteConfig.description,
  email: siteConfig.contactEmail,
  telephone: siteConfig.contactPhone,
  areaServed: "MY",
  knowsLanguage: ["English", "Malay"],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <LocaleProvider>
          <CartProvider>
            <SkipLink />
            <SiteHeader />
            <main id="main-content" className="flex flex-1 flex-col">
              {children}
            </main>
            <SiteFooter />
          </CartProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
