import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { CartClient } from "./cart-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.marketplace.cartPageTitle,
    description: dict.marketplace.cartPageSubtitle,
    locale,
    pathname: "/keranjang",
  });
}

export default async function CartPage() {
  const { dict } = await getCurrentDictionary();

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Keranjang Belanja
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.marketplace.cartPageTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {dict.marketplace.cartPageSubtitle}
        </p>
      </div>

      <CartClient />
    </main>
  );
}
