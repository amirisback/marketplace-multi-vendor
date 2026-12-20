"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAllProducts, useCart } from "@/app/_hooks/use-marketplace-store";
import { ProductCard } from "@/app/_components/product-card";
import { StoreBadge } from "@/app/_components/store-badge";
import {
  SEED_STORES,
  calculateCommission,
  formatRupiah,
  getCategoryName,
  getStoreById,
} from "@/lib/marketplace";
import type { Product } from "@/types/marketplace";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  StarIcon,
  TruckIcon,
} from "@/app/_components/icons";

export function ProductDetailClient({
  slug,
  initialProduct,
}: {
  slug: string;
  initialProduct?: Product;
}) {
  const router = useRouter();
  const { products } = useAllProducts();
  const { addItem } = useCart();

  const product = useMemo(
    () => initialProduct ?? products.find((p) => p.slug === slug),
    [initialProduct, products, slug]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialProduct?.variants[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Produk tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Produk yang Anda cari mungkin sudah dihapus oleh penjual.
        </p>
        <Link
          href="/produk"
          className="mt-6 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const store = getStoreById(product.storeId, SEED_STORES);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const unitPrice =
    product.price + (activeVariant ? activeVariant.priceDelta : 0);
  const maxStock = activeVariant ? activeVariant.stock : product.stock;
  const lineSubtotal = unitPrice * quantity;
  const commission = calculateCommission(lineSubtotal, 0.06);

  const relatedProducts = products
    .filter((p) => p.storeId === product.storeId && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = (redirectToCart: boolean) => {
    addItem({
      productId: product.id,
      variantId: activeVariant ? activeVariant.id : "default",
      quantity,
    });
    if (redirectToCart) {
      router.push("/keranjang");
      return;
    }
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-primary">
              Beranda
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/produk" className="hover:text-primary">
              Produk
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/produk?kategori=${product.category}`}
              className="hover:text-primary"
            >
              {getCategoryName(product.category)}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="truncate font-semibold text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      {/* Main Split View */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image gallery */}
        <div className="lg:col-span-5">
          <div className="relative aspect-[5/4] overflow-hidden rounded-3xl border border-border bg-muted shadow-xs">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <span className="absolute top-4 left-4 rounded-full bg-card/92 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur-xs">
              {getCategoryName(product.category)}
            </span>
          </div>
        </div>

        {/* Info & actions */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <StarIcon className="h-4 w-4" />
                {product.rating.toFixed(1)}
              </span>
              <span className="tabular-nums">
                ({product.reviewCount} ulasan)
              </span>
              <span aria-hidden="true">•</span>
              <span className="tabular-nums">{product.soldCount} terjual</span>
              <span aria-hidden="true">•</span>
              <span className="tabular-nums">
                Berat {product.weightGram} gram
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3 border-y border-border py-4">
            <p className="text-3xl font-bold text-primary tabular-nums">
              {formatRupiah(unitPrice)}
            </p>
            {product.originalPrice && product.originalPrice > product.price ? (
              <p className="text-base text-muted-foreground line-through tabular-nums">
                {formatRupiah(product.originalPrice)}
              </p>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.summary}
          </p>

          {/* Variants */}
          {product.variants.length > 0 ? (
            <div>
              <p className="mb-2.5 text-sm font-semibold text-foreground">
                Pilih Varian:{" "}
                <span className="font-normal text-muted-foreground">
                  {activeVariant?.label}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-card text-foreground hover:border-primary/40"
                      }`}
                    >
                      {variant.label}
                      {variant.priceDelta > 0
                        ? ` (+${formatRupiah(variant.priceDelta)})`
                        : variant.priceDelta < 0
                          ? ` (${formatRupiah(variant.priceDelta)})`
                          : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Quantity & Actions */}
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-foreground">
                  Jumlah
                </span>
                <div className="inline-flex items-center rounded-full border border-input bg-background">
                  <button
                    type="button"
                    aria-label="Kurangi jumlah"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-l-full text-foreground hover:bg-muted"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Tambah jumlah"
                    onClick={() =>
                      setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))
                    }
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-r-full text-foreground hover:bg-muted"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Stok: {maxStock}
                </span>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">Subtotal</p>
                <p className="text-lg font-bold text-foreground tabular-nums">
                  {formatRupiah(lineSubtotal)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92"
              >
                {addedFeedback ? (
                  <>
                    <CheckCircleIcon className="h-4.5 w-4.5" />
                    <span>Ditambahkan ke Keranjang</span>
                  </>
                ) : (
                  <>
                    <PlusIcon className="h-4.5 w-4.5" />
                    <span>Tambah ke Keranjang</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-terracotta/40 bg-terracotta-soft px-6 text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-terracotta-foreground"
              >
                <span>Beli Sekarang</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 text-primary" />
                Dilindungi Escrow Terpusat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <TruckIcon className="h-4 w-4 text-terracotta" />
                Pengiriman terpisah per toko
              </span>
              <span className="tabular-nums text-seller">
                Est. bersih penjual: {formatRupiah(commission.netSellerAmount)}{" "}
                (fee 6%)
              </span>
            </div>
          </div>

          {/* Store Card */}
          {store ? (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center">
              <StoreBadge store={store} />
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  Respons {store.responseRate}%
                </span>
                <Link
                  href={`/toko/${store.slug}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/35 bg-primary-soft px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  <span>Kunjungi Toko</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Description, Specs & Reviews */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
          <h2 className="text-xl font-bold text-foreground">
            Deskripsi &amp; Spesifikasi
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.description}
          </p>
          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">{key}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-4 rounded-2xl border border-border bg-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">
              Ulasan Pembeli
            </h2>
            <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600 dark:text-amber-400">
              <StarIcon className="h-4 w-4" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          {product.reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada ulasan tertulis untuk produk ini.
            </p>
          ) : (
            <ul className="space-y-4">
              {product.reviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-foreground">
                      {review.author} •{" "}
                      <span className="font-normal text-muted-foreground">
                        {review.city}
                      </span>
                    </span>
                    <span className="text-muted-foreground">{review.date}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <StarIcon key={idx} className="h-3.5 w-3.5" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Related from same store */}
      {relatedProducts.length > 0 && store ? (
        <section>
          <div className="mb-6 flex items-end justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Produk Lain dari {store.name}
            </h2>
            <Link
              href={`/toko/${store.slug}`}
              className="text-sm font-semibold text-primary hover:text-terracotta"
            >
              Lihat semua
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} store={store} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
