"use client";

import { useMemo, useState } from "react";
import { useAllProducts } from "@/app/_hooks/use-marketplace-store";
import { ProductCard } from "@/app/_components/product-card";
import {
  COURIERS,
  PLATFORM_CONFIG,
  filterAndSortProducts,
  getAvailableCouriersForStore,
} from "@/lib/marketplace";
import type { Store } from "@/types/marketplace";
import { SearchIcon, TruckIcon } from "@/app/_components/icons";

export function StorefrontClient({ store }: { store: Store }) {
  const { products } = useAllProducts();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<
    "popular" | "newest" | "price-asc" | "price-desc" | "rating"
  >("popular");

  const couriers = useMemo(
    () => getAvailableCouriersForStore(store, COURIERS),
    [store]
  );

  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === store.id),
    [products, store.id]
  );

  const storeCategories = useMemo(() => {
    const slugs = new Set(storeProducts.map((p) => p.category));
    return PLATFORM_CONFIG.categories.filter((c) => slugs.has(c.slug));
  }, [storeProducts]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(storeProducts, [store], {
        query,
        category,
        sort,
      }),
    [storeProducts, store, query, category, sort]
  );

  return (
    <div className="space-y-8">
      {/* Courier & Storefront Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <TruckIcon className="h-4 w-4 text-primary" />
            Kurir Didukung Toko:
          </span>
          {couriers.map((courier) => (
            <span
              key={courier.id}
              className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground"
            >
              {courier.name} ({courier.etaDays})
            </span>
          ))}
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          Total {storeProducts.length} produk di etalase
        </span>
      </div>

      {/* Storefront Filter Toolbar */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Cari produk di ${store.name}...`}
            className="h-11 w-full rounded-xl border border-input bg-card pr-4 pl-10 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter kategori etalase"
            className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">Semua Kategori</option>
            {storeCategories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value as
                  "popular" | "newest" | "price-asc" | "price-desc" | "rating"
              )
            }
            aria-label="Urutkan produk"
            className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="popular">Terlaris</option>
            <option value="newest">Terbaru</option>
            <option value="price-asc">Harga Terendah</option>
            <option value="price-desc">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-base font-semibold text-foreground">
            Produk tidak ditemukan di etalase ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} store={store} />
          ))}
        </div>
      )}
    </div>
  );
}
