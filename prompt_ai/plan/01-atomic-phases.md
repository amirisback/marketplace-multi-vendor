# Atomic Phase Plan — PasarKarya Nusantara (Multi-Vendor Marketplace)

## Brand & Architecture
- **Brand:** PasarKarya Nusantara
- **Concept:** Marketplace multi-vendor agregator produk UMKM & kerajinan lokal Indonesia dengan etalase per toko (`/toko/[slug]`), keranjang belanja dikelompokkan per toko (`/keranjang`), checkout pembayaran terpusat single-payment escrow (`/checkout`), dan Seller Center (`/seller`) dengan transparansi komisi platform 6% vs pendapatan bersih penjual.
- **Visual System:** Emerald (`#047857` / dark `#34d399`), Terracotta (`#c2410c` / dark `#fb923c`), Seller Accent Indigo (`#4338ca` / dark `#818cf8`), Canvas (`#f9fafb` / dark `#090d0c`).
- **Constraints:** Zero new dependencies, zero `@ts-ignore`/`eslint-disable`/`any`, `next/image` for all images, `ThemeSwitcher` & `LanguageSwitcher` kept in repo but hidden from UI, full `id`/`en` dictionary parity, delete `src/app/demo-encryption/`.

## Phase 1 — Cleanup, Config, SEO & Tests
- Delete `src/app/demo-encryption/`.
- Update `.env`, `next.config.ts` (safe SVG handling for `next/image`), `src/app/manifest.ts`, `src/app/sitemap.ts`, `src/lib/seo.ts`, `src/app/global-error.tsx`.
- Update `e2e/app.test.ts` (remove demo-encryption tests, assert `PasarKarya Nusantara`) and `playwright/app.browser.ts`.

## Phase 2 — Design System, Dictionaries & Bespoke SVG Assets
- Update `src/app/globals.css` with Emerald, Terracotta, and Seller Indigo tokens (light + dark).
- Update `src/app/layout.tsx` viewport themeColor & metadata wiring.
- Expand `src/dictionaries/id.json` and `src/dictionaries/en.json` preserving all existing top-level keys.
- Generate bespoke SVG assets under `public/images/` (hero ecosystem illustration, 6 store banners, 14 product illustrations, 2 fallback category visuals).

## Phase 3 — Domain Types, Seed JSON, Business Logic & Unit Tests
- Create `src/types/marketplace.ts`.
- Create dummy JSON datasets in `src/data/`: `stores.json` (6 verified vendors), `products.json` (14 cross-vendor products), `couriers.json` (5 couriers), `platform-config.json` (6% commission, escrow service fee, payment methods), `orders.json` (seeded seller orders).
- Create pure helpers in `src/lib/marketplace.ts` (grouping cart per store, shipping calculation, single-payment escrow checkout summary, 6% commission breakdown, filtering/sorting, seller metrics).
- Add unit tests in `src/lib/__tests__/marketplace.test.ts`.

## Phase 4 — Shared UI Components & Client Persistence Hook
- Create `src/app/_hooks/use-marketplace-store.ts` (`localStorage` + `useSyncExternalStore` SSR-safe sync across routes).
- Create `src/app/_components/icons.tsx` (custom inline SVG icons).
- Create `site-header.tsx`, `site-footer.tsx`, `store-badge.tsx`, `product-card.tsx`, `store-card.tsx`, `commission-breakdown.tsx`, `cart-link-badge.tsx`.

## Phase 5 — Buyer Experience Routes
- `/` Homepage: ecosystem hero, product categories, verified featured stores, best-selling products across vendors, "Buka Toko Gratis" CTA to `/seller`.
- `/produk` Global catalog: search + filters (category, store city, store, price range, rating, sort), seamlessly includes seller-added products from `localStorage`.
- `/produk/[slug]` Product detail: gallery, variant picker, verified store info card linking to `/toko/[slug]`, reviews, add-to-cart action.
- `/toko` & `/toko/[slug]` Vendor directory and dedicated storefront pages with banner, location, rating, category/sort filters, and live seller-added products.

## Phase 6 — Multi-Vendor Cart, Escrow Checkout & Seller Center
- `/keranjang`: auto-grouped cart items by store, quantity controls, per-store courier selection, subtotal per store, escrow summary preview.
- `/checkout`: centralized single-payment escrow simulation across multiple stores, payment method selector (QRIS, Virtual Account, E-Wallet), shipping breakdown per store, commission transparency, persists order to `localStorage` so it appears immediately inside `/seller`.
- `/seller`: Seller Center dashboard with Indigo accent, active store switcher, gross vs 6% platform commission vs net seller balance KPIs, incoming order table (seeded + live checkout orders), product inventory list, and Add New Product form saving to `localStorage`.

## Phase 7 — Verification & Git Push
- Run `bun run format`, `bun run typecheck`, `bun run lint`, `bun test`, `bun run build`.
- Commit and push to `origin master`.
