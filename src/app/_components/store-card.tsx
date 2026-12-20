import Image from "next/image";
import Link from "next/link";
import { getCategoryName } from "@/lib/marketplace";
import type { Store } from "@/types/marketplace";
import { ArrowRightIcon, MapPinIcon, StarIcon, VerifiedIcon } from "./icons";
import { getStoreSwatchClass } from "./store-badge";

export interface StoreCardProps {
  store: Store;
  productCount: number;
}

export function StoreCard({ store, productCount }: StoreCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <div className="relative h-28 w-full overflow-hidden bg-muted">
        <Image
          src={store.banner}
          alt={`Banner ${store.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 pt-0">
        <div className="-mt-7 mb-3 flex items-end justify-between gap-2">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-card text-lg font-bold shadow-xs ${getStoreSwatchClass(store.id)}`}
            aria-hidden="true"
          >
            {store.monogram}
          </div>
          {store.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
              <VerifiedIcon className="h-3.5 w-3.5" />
              Terverifikasi
            </span>
          ) : null}
        </div>

        <h3 className="text-lg font-bold tracking-tight text-foreground">
          {store.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {store.tagline}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPinIcon className="h-3.5 w-3.5 text-terracotta" />
            {store.city}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
            <StarIcon className="h-3.5 w-3.5" />
            {store.rating.toFixed(1)} ({store.reviewCount})
          </span>
          <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-foreground">
            {getCategoryName(store.specialty)}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 mt-5">
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {productCount} produk aktif
          </span>
          <Link
            href={`/toko/${store.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-terracotta"
          >
            <span>Kunjungi Toko</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
