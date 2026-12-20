"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/app/_hooks/use-marketplace-store";
import { formatRupiah, getCategoryName } from "@/lib/marketplace";
import type { Product, Store } from "@/types/marketplace";
import { CheckCircleIcon, PlusIcon, StarIcon, VerifiedIcon } from "./icons";

export interface ProductCardProps {
  product: Product;
  store?: Store;
}

export function ProductCard({ product, store }: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const defaultVariant = product.variants[0];
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : 0;

  const handleQuickAdd = () => {
    addItem({
      productId: product.id,
      variantId: defaultVariant ? defaultVariant.id : "default",
      quantity: 1,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <Link
        href={`/produk/${product.slug}`}
        className="relative aspect-[5/4] w-full overflow-hidden bg-muted"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 rounded-full bg-card/92 px-2.5 py-1 text-[11px] font-semibold text-foreground backdrop-blur-xs">
          {getCategoryName(product.category)}
        </span>
        {discountPct > 0 ? (
          <span className="absolute top-3 right-3 rounded-full bg-terracotta px-2 py-0.5 text-[11px] font-bold text-terracotta-foreground tabular-nums">
            −{discountPct}%
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {store ? (
          <Link
            href={`/toko/${store.slug}`}
            className="mb-1.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <VerifiedIcon className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="truncate">{store.name}</span>
            <span className="text-border">•</span>
            <span className="shrink-0">{store.city}</span>
          </Link>
        ) : null}

        <Link
          href={`/produk/${product.slug}`}
          className="line-clamp-2 text-[15px] leading-snug font-semibold text-foreground transition-colors group-hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
            <StarIcon className="h-3.5 w-3.5" />
            {product.rating.toFixed(1)}
          </span>
          <span aria-hidden="true">•</span>
          <span className="tabular-nums">{product.soldCount} terjual</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div className="min-w-0">
            {product.originalPrice && product.originalPrice > product.price ? (
              <p className="text-xs text-muted-foreground line-through tabular-nums">
                {formatRupiah(product.originalPrice)}
              </p>
            ) : null}
            <p className="text-base font-bold text-foreground tabular-nums">
              {formatRupiah(product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-semibold transition-all ${
              justAdded
                ? "bg-primary text-primary-foreground"
                : "border border-primary/30 bg-primary-soft text-primary hover:bg-primary hover:text-primary-foreground"
            }`}
          >
            {justAdded ? (
              <>
                <CheckCircleIcon className="h-3.5 w-3.5" />
                <span>Masuk</span>
              </>
            ) : (
              <>
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Keranjang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
