"use client";

import { useMemo, useState } from "react";
import { useAllProducts } from "@/app/_hooks/use-marketplace-store";
import { ProductCard } from "@/app/_components/product-card";
import {
  PLATFORM_CONFIG,
  SEED_STORES,
  filterAndSortProducts,
  getStoreById,
  getUniqueStoreCities,
} from "@/lib/marketplace";
import { SearchIcon } from "@/app/_components/icons";

export interface ProductsCatalogClientProps {
  initialQuery?: string;
  initialCategory?: string;
  initialCity?: string;
  initialStoreSlug?: string;
}

export function ProductsCatalogClient({
  initialQuery = "",
  initialCategory = "all",
  initialCity = "all",
  initialStoreSlug = "all",
}: ProductsCatalogClientProps) {
  const { products } = useAllProducts();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [city, setCity] = useState(initialCity);
  const [storeSlug, setStoreSlug] = useState(initialStoreSlug);
  const [minRating, setMinRating] = useState(0);
  const [pricePreset, setPricePreset] = useState("all");
  const [sort, setSort] = useState<
    "popular" | "newest" | "price-asc" | "price-desc" | "rating"
  >("popular");

  const cities = useMemo(() => getUniqueStoreCities(SEED_STORES), []);

  const { minPrice, maxPrice } = useMemo(() => {
    switch (pricePreset) {
      case "under-100":
        return { minPrice: undefined, maxPrice: 100000 };
      case "100-250":
        return { minPrice: 100000, maxPrice: 250000 };
      case "over-250":
        return { minPrice: 250000, maxPrice: undefined };
      default:
        return { minPrice: undefined, maxPrice: undefined };
    }
  }, [pricePreset]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, SEED_STORES, {
        query,
        category,
        city,
        storeSlug,
        minPrice,
        maxPrice,
        minRating,
        sort,
      }),
    [
      products,
      query,
      category,
      city,
      storeSlug,
      minPrice,
      maxPrice,
      minRating,
      sort,
    ]
  );

  const hasFilters =
    query !== "" ||
    category !== "all" ||
    city !== "all" ||
    storeSlug !== "all" ||
    pricePreset !== "all" ||
    minRating > 0;

  const resetAll = () => {
    setQuery("");
    setCategory("all");
    setCity("all");
    setStoreSlug("all");
    setPricePreset("all");
    setMinRating(0);
    setSort("popular");
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk, kategori, atau toko..."
              aria-label="Cari produk global"
              className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter kategori"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Semua Kategori</option>
              {PLATFORM_CONFIG.categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={city}
              onChange={(event) => setCity(event.target.value)}
              aria-label="Filter kota penjual"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Semua Lokasi</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={storeSlug}
              onChange={(event) => setStoreSlug(event.target.value)}
              aria-label="Filter toko penjual"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Semua Toko</option>
              {SEED_STORES.map((store) => (
                <option key={store.id} value={store.slug}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={pricePreset}
              onChange={(event) => setPricePreset(event.target.value)}
              aria-label="Filter rentang harga"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="all">Semua Harga</option>
              <option value="under-100">&lt; Rp 100.000</option>
              <option value="100-250">Rp 100rb - 250rb</option>
              <option value="over-250">&gt; Rp 250.000</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {[0, 4.5, 4.8].map((ratingVal) => (
              <button
                key={ratingVal}
                type="button"
                onClick={() => setMinRating(ratingVal)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  minRating === ratingVal
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {ratingVal === 0 ? "Semua Rating" : `Rating ≥ ${ratingVal}`}
              </button>
            ))}
            {hasFilters ? (
              <button
                type="button"
                onClick={resetAll}
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-semibold text-terracotta hover:bg-terracotta-soft"
              >
                Reset Filter
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="catalog-sort" className="text-muted-foreground">
              Urutkan:
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) =>
                setSort(
                  event.target.value as
                    "popular" | "newest" | "price-asc" | "price-desc" | "rating"
                )
              }
              className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
            >
              <option value="popular">Terlaris</option>
              <option value="newest">Terbaru</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="rating">Rating Tertinggi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>
          Menampilkan{" "}
          <strong className="text-foreground">{filtered.length}</strong> produk
          lintas toko
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-base font-semibold text-foreground">
            Produk tidak ditemukan dengan filter saat ini.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Coba longgarkan kata kunci, lokasi toko, atau rentang harga.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Tampilkan Semua Produk
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              store={getStoreById(product.storeId, SEED_STORES)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
