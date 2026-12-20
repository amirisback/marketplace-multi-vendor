"use client";

import { useMemo, useState } from "react";
import { useAllProducts } from "@/app/_hooks/use-marketplace-store";
import { StoreCard } from "@/app/_components/store-card";
import {
  PLATFORM_CONFIG,
  SEED_STORES,
  getUniqueStoreCities,
} from "@/lib/marketplace";
import { SearchIcon } from "@/app/_components/icons";

export function StoresDirectoryClient() {
  const { products } = useAllProducts();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [specialty, setSpecialty] = useState("all");

  const cities = useMemo(() => getUniqueStoreCities(SEED_STORES), []);

  const productCountByStore = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      map.set(product.storeId, (map.get(product.storeId) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEED_STORES.filter((store) => {
      if (city !== "all" && store.city !== city) return false;
      if (specialty !== "all" && store.specialty !== specialty) return false;
      if (q) {
        const hay =
          `${store.name} ${store.city} ${store.province} ${store.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, city, specialty]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama toko, kota, atau kerajinan..."
            className="h-11 w-full rounded-xl border border-input bg-background pr-4 pl-10 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={city}
            onChange={(event) => setCity(event.target.value)}
            aria-label="Filter kota toko"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">Semua Kota</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={specialty}
            onChange={(event) => setSpecialty(event.target.value)}
            aria-label="Filter spesialisasi toko"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            <option value="all">Semua Spesialisasi</option>
            {PLATFORM_CONFIG.categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Menampilkan{" "}
        <strong className="text-foreground">{filteredStores.length}</strong>{" "}
        toko terverifikasi
      </p>

      {filteredStores.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <p className="text-base font-semibold text-foreground">
            Tidak ada toko yang sesuai filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCity("all");
              setSpecialty("all");
            }}
            className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStores.map((store) => (
            <StoreCard
              key={store.id}
              store={store}
              productCount={productCountByStore.get(store.id) ?? 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
