import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentDictionary } from "@/lib/i18n-server";
import { generatePageSeo } from "@/lib/seo";
import {
  SEED_STORES,
  getCategoryName,
  getStoreBySlug,
} from "@/lib/marketplace";
import { getStoreSwatchClass } from "@/app/_components/store-badge";
import {
  MapPinIcon,
  StarIcon,
  StoreIcon,
  VerifiedIcon,
} from "@/app/_components/icons";
import { StorefrontClient } from "./storefront-client";

export function generateStaticParams() {
  return SEED_STORES.map((store) => ({ slug: store.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { locale } = await getCurrentDictionary();
  const store = getStoreBySlug(slug, SEED_STORES);

  if (!store) {
    return generatePageSeo({
      title: "Toko Tidak Ditemukan",
      description: "Etalase toko yang Anda cari tidak tersedia.",
      locale,
      pathname: `/toko/${slug}`,
      noIndex: true,
    });
  }

  return generatePageSeo({
    title: `${store.name} — Etalase Toko`,
    description: `${store.tagline} (${store.city}, ${store.province})`,
    locale,
    pathname: `/toko/${store.slug}`,
  });
}

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = getStoreBySlug(slug, SEED_STORES);

  if (!store) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-5 text-xs text-muted-foreground"
      >
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-primary">
              Beranda
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/toko" className="hover:text-primary">
              Direktori Toko
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-foreground">{store.name}</li>
        </ol>
      </nav>

      {/* Storefront Hero Banner */}
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
        <div className="relative h-44 w-full sm:h-56">
          <Image
            src={store.banner}
            alt={`Banner ${store.name}`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-10 flex flex-col justify-between gap-4 sm:-mt-12 sm:flex-row sm:items-end">
            <div className="flex items-end gap-4">
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-card text-2xl font-bold shadow-sm sm:h-24 sm:w-24 sm:text-3xl ${getStoreSwatchClass(store.id)}`}
                aria-hidden="true"
              >
                {store.monogram}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {store.name}
                  </h1>
                  {store.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                      <VerifiedIcon className="h-3.5 w-3.5" />
                      Terverifikasi
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {store.tagline}
                </p>
              </div>
            </div>

            <Link
              href="/seller"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-seller/30 bg-seller-soft px-4 text-xs font-semibold text-seller transition-colors hover:bg-seller hover:text-seller-foreground"
            >
              <StoreIcon className="h-4 w-4" />
              <span>Kelola di Seller Center</span>
            </Link>
          </div>

          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {store.description}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">
                Lokasi Pengiriman
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-foreground">
                <MapPinIcon className="h-4 w-4 text-terracotta" />
                {store.city}, {store.province}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Rating Toko</dt>
              <dd className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-amber-600 dark:text-amber-400">
                <StarIcon className="h-4 w-4" />
                {store.rating.toFixed(1)} ({store.reviewCount} ulasan)
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Spesialisasi</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {getCategoryName(store.specialty)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Respons Chat</dt>
              <dd className="mt-1 text-sm font-semibold text-primary tabular-nums">
                {store.responseRate}% • Sejak {store.joinedYear}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-8">
        <StorefrontClient store={store} />
      </section>
    </main>
  );
}
