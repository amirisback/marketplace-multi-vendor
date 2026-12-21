import Image from "next/image";
import Link from "next/link";
import { getCurrentDictionary } from "@/lib/i18n-server";
import {
  PLATFORM_CONFIG,
  SEED_PRODUCTS,
  SEED_STORES,
  getStoreById,
  getUniqueStoreCities,
} from "@/lib/marketplace";
import { ProductCard } from "./_components/product-card";
import { StoreCard } from "./_components/store-card";
import { CommissionBreakdown } from "./_components/commission-breakdown";
import {
  ArrowRightIcon,
  ShieldCheckIcon,
  StoreIcon,
  VerifiedIcon,
} from "./_components/icons";

export default async function HomePage() {
  const { dict } = await getCurrentDictionary();

  const citiesCount = getUniqueStoreCities(SEED_STORES).length;
  const bestSellers = [...SEED_PRODUCTS]
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 8);

  const productCountByStore = new Map<string, number>();
  for (const product of SEED_PRODUCTS) {
    productCountByStore.set(
      product.storeId,
      (productCountByStore.get(product.storeId) ?? 0) + 1
    );
  }

  return (
    <main className="flex-1 bg-background text-foreground">
      {/* Hero Ecosystem */}
      <section className="relative overflow-hidden border-b border-border bg-card nusantara-grid">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="animate-fade-up lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary-soft px-3.5 py-1.5 text-xs font-semibold text-primary">
              <VerifiedIcon className="h-4 w-4" />
              {dict.home.eyebrow}
            </span>

            <h1 className="mt-5 text-3xl leading-[1.12] font-bold tracking-tight text-foreground sm:text-5xl">
              {dict.home.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {dict.home.subtitle}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              {dict.home.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/produk"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-92"
              >
                <span>{dict.home.ctaExplore}</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/seller"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-seller/35 bg-seller-soft px-6 text-sm font-semibold text-seller transition-colors hover:bg-seller hover:text-seller-foreground"
              >
                <StoreIcon className="h-4 w-4" />
                <span>{dict.home.ctaOpenStore}</span>
              </Link>
            </div>

            <dl className="mt-9 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-4">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {dict.home.statStores}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                  {SEED_STORES.length}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {dict.home.statProducts}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                  {SEED_PRODUCTS.length}+
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {dict.home.statCities}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-foreground tabular-nums">
                  {citiesCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {dict.home.statCommission}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-seller tabular-nums">
                  {Math.round(PLATFORM_CONFIG.commissionRate * 100)}%
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
              <Image
                src="/images/hero-marketplace.webp"
                alt="Visualisasi ekosistem multi-vendor PasarKarya Nusantara dengan escrow terpusat"
                width={800}
                height={520}
                priority
                className="h-auto w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.home.categoriesTitle}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {dict.home.categoriesSubtitle}
            </p>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-terracotta"
          >
            <span>{dict.home.viewAllProducts}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PLATFORM_CONFIG.categories.map((cat) => {
            const count = SEED_PRODUCTS.filter(
              (p) => p.category === cat.slug
            ).length;
            return (
              <Link
                key={cat.slug}
                href={`/produk?kategori=${cat.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-xs font-bold text-primary">
                  {cat.name.slice(0, 2).toUpperCase()}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-foreground group-hover:text-primary">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {cat.description}
                </p>
                <span className="mt-auto pt-3 text-[11px] font-semibold text-terracotta tabular-nums">
                  {count} produk
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best-selling products across vendors */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.home.productsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {dict.home.productsSubtitle}
            </p>
          </div>
          <Link
            href="/produk"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-terracotta"
          >
            <span>{dict.home.viewAllProducts}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              store={getStoreById(product.storeId, SEED_STORES)}
            />
          ))}
        </div>
      </section>

      {/* Featured Verified Stores */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.home.storesTitle}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
              {dict.home.storesSubtitle}
            </p>
          </div>
          <Link
            href="/toko"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-terracotta"
          >
            <span>{dict.home.viewAllStores}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SEED_STORES.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              productCount={productCountByStore.get(store.id) ?? 0}
            />
          ))}
        </div>
      </section>

      {/* Centralized Escrow & Transparent Commission Explainer */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheckIcon className="h-4 w-4" />
              Arsitektur Multi-Vendor &amp; Escrow
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {dict.home.escrowTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.escrowSubtitle}
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  step: "01",
                  title: dict.home.escrowStep1Title,
                  desc: dict.home.escrowStep1Desc,
                },
                {
                  step: "02",
                  title: dict.home.escrowStep2Title,
                  desc: dict.home.escrowStep2Desc,
                },
                {
                  step: "03",
                  title: dict.home.escrowStep3Title,
                  desc: dict.home.escrowStep3Desc,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-background p-4"
                >
                  <span className="font-mono text-xs font-bold text-terracotta">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-sm font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <CommissionBreakdown
              grossAmount={500000}
              commissionFee={30000}
              netSellerAmount={470000}
              commissionRate={PLATFORM_CONFIG.commissionRate}
              title="Contoh Transaksi Rp 500.000"
            />
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Seluruh biaya layanan escrow terpusat hanya ditagihkan 1 kali per
              checkout (Rp 2.500), meski Anda membeli dari 3 atau 6 toko
              sekaligus.
            </p>
          </div>
        </div>
      </section>

      {/* Open Store CTA (Seller Center Indigo Accent) */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-seller/25 bg-seller p-8 text-seller-foreground sm:p-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase opacity-85">
              {dict.home.sellerBannerEyebrow}
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-4xl">
              {dict.home.sellerBannerTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed opacity-90 sm:text-base">
              {dict.home.sellerBannerDesc}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/seller"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-[#312e81] transition-opacity hover:opacity-92"
              >
                <StoreIcon className="h-4 w-4" />
                <span>{dict.home.sellerBannerCta}</span>
              </Link>
              <Link
                href="/toko"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <span>{dict.home.viewAllStores}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
