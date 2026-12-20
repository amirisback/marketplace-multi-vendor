import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo, generateOrganizationJsonLd } from "@/lib/seo";
import { ThemeProvider } from "./providers";
import { SiteHeader } from "./_components/site-header";
import { SiteFooter } from "./_components/site-footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();

  return {
    ...generatePageSeo({
      title: dict.metadata.title,
      description: dict.metadata.description,
      locale,
    }),
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: dict.metadata.title,
    },
    formatDetection: {
      telephone: false,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#047857" },
    { media: "(prefers-color-scheme: dark)", color: "#090d0c" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dict } = await getCurrentDictionary();
  const organizationJsonLd = generateOrganizationJsonLd();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* JSON-LD Structured Data — Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader
            labels={{
              appName: dict.common.appName,
              home: dict.nav.home,
              products: dict.nav.products,
              stores: dict.nav.stores,
              cart: dict.nav.cart,
              sellerCenter: dict.nav.sellerCenter,
              searchPlaceholder: dict.nav.searchPlaceholder,
            }}
          />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter
            labels={{
              copyright: dict.footer.copyright,
              buyerTitle: dict.footer.buyerTitle,
              sellerTitle: dict.footer.sellerTitle,
              ecosystemTitle: dict.footer.ecosystemTitle,
              escrowNote: dict.footer.escrowNote,
              products: dict.nav.products,
              stores: dict.nav.stores,
              cart: dict.nav.cart,
              checkout: dict.marketplace.checkoutPageTitle,
              sellerCenter: dict.nav.sellerCenter,
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
