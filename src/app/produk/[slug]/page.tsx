import type { Metadata } from "next";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import { SEED_PRODUCTS, getProductBySlug } from "@/lib/marketplace";
import { ProductDetailClient } from "./product-detail-client";

export function generateStaticParams() {
  return SEED_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getCurrentDictionary();
  const product = getProductBySlug(slug, SEED_PRODUCTS);

  if (!product) {
    return generatePageSeo({
      title: "Detail Produk",
      description: "Informasi produk UMKM di PasarKarya Nusantara.",
      locale,
      pathname: `/produk/${slug}`,
    });
  }

  return generatePageSeo({
    title: product.name,
    description: product.summary,
    locale,
    pathname: `/produk/${product.slug}`,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug, SEED_PRODUCTS);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <ProductDetailClient slug={slug} initialProduct={product} />
    </main>
  );
}
