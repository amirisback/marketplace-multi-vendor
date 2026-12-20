"use client";

import Link from "next/link";
import { useCart } from "@/app/_hooks/use-marketplace-store";
import { CartIcon } from "./icons";

export function CartLinkBadge({ label }: { label: string }) {
  const { totalCount } = useCart();

  return (
    <Link
      href="/keranjang"
      aria-label={`${label} (${totalCount} item)`}
      className="relative inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
    >
      <CartIcon className="h-4.5 w-4.5" />
      <span className="hidden sm:inline">{label}</span>
      {totalCount > 0 ? (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-terracotta-foreground tabular-nums">
          {totalCount > 99 ? "99+" : totalCount}
        </span>
      ) : null}
    </Link>
  );
}
