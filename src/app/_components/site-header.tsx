"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BrandLogoIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  StoreIcon,
} from "./icons";
import { CartLinkBadge } from "./cart-link-badge";

export interface SiteHeaderLabels {
  appName: string;
  home: string;
  products: string;
  stores: string;
  cart: string;
  sellerCenter: string;
  searchPlaceholder: string;
}

export function SiteHeader({ labels }: { labels: SiteHeaderLabels }) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: labels.home },
    { href: "/produk", label: labels.products },
    { href: "/toko", label: labels.stores },
  ];

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    setMenuOpen(false);
    router.push(
      trimmed ? `/produk?q=${encodeURIComponent(trimmed)}` : "/produk"
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-primary transition-opacity hover:opacity-90"
        >
          <BrandLogoIcon className="h-9 w-9" />
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight text-foreground">
              PasarKarya
            </span>
            <span className="text-[10px] font-semibold tracking-widest text-muted-foreground uppercase">
              Nusantara
            </span>
          </span>
        </Link>

        {/* Desktop global search */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center md:flex"
          role="search"
        >
          <div className="relative w-full">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="h-10 w-full rounded-full border border-input bg-background pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </div>
        </form>

        {/* Desktop navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/seller"
            className={`hidden h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors sm:inline-flex ${
              pathname.startsWith("/seller")
                ? "bg-seller text-seller-foreground"
                : "border border-seller/30 bg-seller-soft text-seller hover:bg-seller hover:text-seller-foreground"
            }`}
          >
            <StoreIcon className="h-4 w-4" />
            <span>{labels.sellerCenter}</span>
          </Link>

          <CartLinkBadge label={labels.cart} />

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigasi"
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground lg:hidden"
          >
            {menuOpen ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen ? (
        <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-3" role="search">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.searchPlaceholder}
                className="h-10 w-full rounded-full border border-input bg-background pr-4 pl-10 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </form>
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-primary-soft text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/seller"
              onClick={() => setMenuOpen(false)}
              className="mt-1 inline-flex items-center gap-2 rounded-xl bg-seller-soft px-4 py-2.5 text-sm font-semibold text-seller"
            >
              <StoreIcon className="h-4 w-4" />
              <span>{labels.sellerCenter}</span>
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
