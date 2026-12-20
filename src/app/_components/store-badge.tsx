import Link from "next/link";
import type { Store } from "@/types/marketplace";
import { MapPinIcon, StarIcon, VerifiedIcon } from "./icons";

export function getStoreSwatchClass(storeId: string): string {
  switch (storeId) {
    case "store-tenun-ntt":
      return "bg-[#9a3412] text-white";
    case "store-gerabah-kasongan":
      return "bg-[#c2410c] text-white";
    case "store-kopi-gayo":
      return "bg-[#047857] text-white";
    case "store-anyaman-lombok":
      return "bg-[#b45309] text-white";
    case "store-batik-laweyan":
      return "bg-[#4338ca] text-white";
    case "store-rempah-maluku":
      return "bg-[#0f766e] text-white";
    default:
      return "bg-primary text-primary-foreground";
  }
}

export interface StoreBadgeProps {
  store: Store;
  compact?: boolean;
  linked?: boolean;
}

export function StoreBadge({
  store,
  compact = false,
  linked = true,
}: StoreBadgeProps) {
  const inner = (
    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md font-bold ${getStoreSwatchClass(store.id)} ${
          compact ? "h-5 w-5 text-[10px]" : "h-7 w-7 text-xs"
        }`}
        aria-hidden="true"
      >
        {store.monogram}
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="inline-flex items-center gap-1 truncate font-semibold text-foreground">
          <span className="truncate">{store.name}</span>
          {store.verified ? (
            <VerifiedIcon
              className="h-3.5 w-3.5 shrink-0 text-primary"
              aria-label="Toko Terverifikasi"
            />
          ) : null}
        </span>
        {!compact ? (
          <span className="mt-0.5 inline-flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-0.5">
              <MapPinIcon className="h-3 w-3" />
              {store.city}
            </span>
            <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
              <StarIcon className="h-3 w-3" />
              {store.rating.toFixed(1)}
            </span>
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!linked) {
    return inner;
  }

  return (
    <Link
      href={`/toko/${store.slug}`}
      className="group inline-flex max-w-full rounded-lg transition-colors hover:text-primary"
    >
      {inner}
    </Link>
  );
}
