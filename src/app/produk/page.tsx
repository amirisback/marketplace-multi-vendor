import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { ProductsCatalogClient } from "./products-catalog-client";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getCurrentDictionary();
  return generatePageSeo({
    title: dict.marketplace.catalogTitle,
    description: dict.marketplace.catalogSubtitle,
    locale,
    pathname: "/produk",
  });
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    kota?: string;
    toko?: string;
  }>;
}) {
  const [{ dict }, sp] = await Promise.all([
    getCurrentDictionary(),
    searchParams,
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">
          Katalog Lintas Penjual
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {dict.marketplace.catalogTitle}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {dict.marketplace.catalogSubtitle}
        </p>
      </div>

      <ProductsCatalogClient
        initialQuery={sp.q ?? ""}
        initialCategory={sp.kategori ?? "all"}
        initialCity={sp.kota ?? "all"}
        initialStoreSlug={sp.toko ?? "all"}
      />
    </main>
  );
}
