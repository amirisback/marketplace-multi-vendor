"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  useActiveSellerStore,
  useAllProducts,
  useMarketplaceOrders,
} from "@/app/_hooks/use-marketplace-store";
import { CommissionBreakdown } from "@/app/_components/commission-breakdown";
import { getStoreSwatchClass } from "@/app/_components/store-badge";
import {
  PLATFORM_CONFIG,
  SEED_STORES,
  calculateCommission,
  calculateSellerDashboardMetrics,
  formatRupiah,
  getCategoryName,
  getOrderStatusLabel,
  getStoreById,
  slugify,
} from "@/lib/marketplace";
import type { CategorySlug, OrderStatus, Product } from "@/types/marketplace";
import {
  ArrowRightIcon,
  ChartBarIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
  VerifiedIcon,
  WalletIcon,
} from "@/app/_components/icons";

const NEXT_STATUS_MAP: Partial<Record<OrderStatus, OrderStatus>> = {
  ESCROW_HELD: "PACKED",
  PACKED: "SHIPPED",
  SHIPPED: "COMPLETED",
};

const STATUS_BADGE_MAP: Record<OrderStatus, string> = {
  ESCROW_HELD:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  PACKED: "bg-seller-soft text-seller",
  SHIPPED: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  COMPLETED: "bg-primary-soft text-primary",
};

export function SellerDashboardClient() {
  const { activeStoreId, setActiveStoreId } = useActiveSellerStore();
  const { products, customProducts, addCustomProduct, deleteCustomProduct } =
    useAllProducts();
  const { orders, customOrders, updateStoreOrderStatus } =
    useMarketplaceOrders();

  const activeStore =
    getStoreById(activeStoreId, SEED_STORES) ?? SEED_STORES[0];

  const [name, setName] = useState("");
  const [category, setCategory] = useState<CategorySlug>(activeStore.specialty);
  const [price, setPrice] = useState("145000");
  const [stock, setStock] = useState("15");
  const [weightGram, setWeightGram] = useState("350");
  const [variantLabel, setVariantLabel] = useState("Standar");
  const [summary, setSummary] = useState("");
  const [createdBanner, setCreatedBanner] = useState<{
    name: string;
    slug: string;
  } | null>(null);
  const [formError, setFormError] = useState("");

  const metrics = useMemo(
    () =>
      calculateSellerDashboardMetrics(
        orders,
        products,
        activeStore.id,
        PLATFORM_CONFIG.commissionRate
      ),
    [orders, products, activeStore.id]
  );

  const storeProducts = useMemo(
    () => products.filter((p) => p.storeId === activeStore.id),
    [products, activeStore.id]
  );

  const customProductIds = useMemo(
    () => new Set(customProducts.map((p) => p.id)),
    [customProducts]
  );

  const customOrderIds = useMemo(
    () => new Set(customOrders.map((o) => o.id)),
    [customOrders]
  );

  const incomingStoreOrders = useMemo(() => {
    const list: Array<{
      orderId: string;
      orderCode: string;
      buyerName: string;
      buyerCity: string;
      paymentMethod: string;
      createdAt: string;
      isCustom: boolean;
      storeOrder: (typeof orders)[number]["storeOrders"][number];
    }> = [];

    for (const order of orders) {
      for (const so of order.storeOrders) {
        if (so.storeId !== activeStore.id) continue;
        list.push({
          orderId: order.id,
          orderCode: order.orderCode,
          buyerName: order.buyerName,
          buyerCity: order.buyerCity,
          paymentMethod: order.paymentMethod,
          createdAt: order.createdAt,
          isCustom: customOrderIds.has(order.id),
          storeOrder: so,
        });
      }
    }
    return list;
  }, [orders, activeStore.id, customOrderIds]);

  const previewCommission = calculateCommission(
    Number(price) || 0,
    PLATFORM_CONFIG.commissionRate
  );

  const handleStoreChange = (storeId: string) => {
    setActiveStoreId(storeId);
    const nextStore = getStoreById(storeId, SEED_STORES);
    if (nextStore) {
      setCategory(nextStore.specialty);
    }
    setCreatedBanner(null);
  };

  const handleCreateProduct = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numericPrice = Math.round(Number(price));
    const numericStock = Math.round(Number(stock));
    const numericWeight = Math.round(Number(weightGram));

    if (!name.trim()) {
      setFormError("Nama produk wajib diisi.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 1000) {
      setFormError("Harga minimal Rp 1.000.");
      return;
    }
    if (!Number.isFinite(numericStock) || numericStock < 1) {
      setFormError("Stok minimal 1 unit.");
      return;
    }

    setFormError("");
    const baseSlug = slugify(name) || "produk-umkm";
    const uniqueSuffix = String(Date.now()).slice(-4);
    const finalSlug = `${baseSlug}-${uniqueSuffix}`;
    const isCulinary =
      category === "kuliner-kopi" || category === "rempah-herbal";

    const newProduct: Product = {
      id: `custom-${Date.now()}`,
      slug: finalSlug,
      storeId: activeStore.id,
      name: name.trim(),
      category,
      price: numericPrice,
      rating: 5.0,
      reviewCount: 0,
      soldCount: 0,
      stock: numericStock,
      weightGram:
        Number.isFinite(numericWeight) && numericWeight > 0
          ? numericWeight
          : 300,
      image: isCulinary
        ? "/images/prod-custom-culinary.webp"
        : "/images/prod-custom-craft.webp",
      summary:
        summary.trim() ||
        `Produk terbaru dari ${activeStore.name}, dikurasi langsung untuk ekosistem PasarKarya Nusantara.`,
      description:
        summary.trim() ||
        `Ditambahkan melalui Seller Center ${activeStore.name} (${activeStore.city}). Transaksi dilindungi rekening bersama escrow dengan skema komisi platform transparan 6%.`,
      specs: {
        Toko: activeStore.name,
        Asal: `${activeStore.city}, ${activeStore.province}`,
        Kategori: getCategoryName(category),
        Berat: `${Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 300} gram`,
      },
      variants: [
        {
          id: `v-${uniqueSuffix}`,
          label: variantLabel.trim() || "Standar",
          priceDelta: 0,
          stock: numericStock,
        },
      ],
      reviews: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    addCustomProduct(newProduct);
    setCreatedBanner({ name: newProduct.name, slug: newProduct.slug });
    setName("");
    setSummary("");
    setVariantLabel("Standar");
  };

  return (
    <div className="space-y-8">
      {/* Active Store Switcher Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-seller/25 bg-seller-soft/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-base font-bold ${getStoreSwatchClass(activeStore.id)}`}
            aria-hidden="true"
          >
            {activeStore.monogram}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-base font-bold text-foreground">
                {activeStore.name}
              </p>
              <VerifiedIcon className="h-4 w-4 text-seller" />
            </div>
            <p className="text-xs text-muted-foreground">
              {activeStore.city}, {activeStore.province} •{" "}
              {getCategoryName(activeStore.specialty)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="seller-store-switcher"
              className="text-xs font-semibold text-seller"
            >
              Pilih Toko Aktif:
            </label>
            <select
              id="seller-store-switcher"
              value={activeStore.id}
              onChange={(event) => handleStoreChange(event.target.value)}
              className="h-10 rounded-xl border border-seller/30 bg-card px-3 text-sm font-semibold text-foreground focus:border-seller focus:outline-none"
            >
              {SEED_STORES.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name} ({store.city})
                </option>
              ))}
            </select>
          </div>
          <Link
            href={`/toko/${activeStore.slug}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-seller/35 bg-card px-4 text-xs font-semibold text-seller transition-colors hover:bg-seller hover:text-seller-foreground"
          >
            <span>Lihat Etalase</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">
              Penjualan Bruto
            </span>
            <ChartBarIcon className="h-4.5 w-4.5 text-foreground" />
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground tabular-nums">
            {formatRupiah(metrics.grossSales)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            Dari {metrics.totalOrders} pesanan toko
          </p>
        </div>

        <div className="rounded-2xl border border-seller/25 bg-seller-soft/50 p-5">
          <div className="flex items-center justify-between text-seller">
            <span className="text-xs font-semibold uppercase">
              Komisi Platform (6%)
            </span>
            <span className="rounded-full bg-seller/15 px-2 py-0.5 text-[10px] font-bold">
              Transparan
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-seller tabular-nums">
            − {formatRupiah(metrics.commissionFee)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Biaya ekosistem &amp; escrow
          </p>
        </div>

        <div className="rounded-2xl border border-primary/30 bg-primary-soft/60 p-5">
          <div className="flex items-center justify-between text-primary">
            <span className="text-xs font-semibold uppercase">
              Saldo Bersih (94%)
            </span>
            <WalletIcon className="h-4.5 w-4.5" />
          </div>
          <p className="mt-3 text-2xl font-bold text-primary tabular-nums">
            {formatRupiah(metrics.netSellerBalance)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Siap cair H+2 setelah diterima
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase">
              Perlu Diproses
            </span>
            <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-bold text-terracotta tabular-nums">
              {metrics.activeProducts} Produk
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-foreground tabular-nums">
            {metrics.pendingOrders} pesanan
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Status escrow / pengemasan
          </p>
        </div>
      </div>

      {/* Commission Visual Breakdown */}
      <CommissionBreakdown
        grossAmount={metrics.grossSales}
        commissionFee={metrics.commissionFee}
        netSellerAmount={metrics.netSellerBalance}
        commissionRate={PLATFORM_CONFIG.commissionRate}
        title={`Rekap Bagi Hasil ${activeStore.name}`}
      />

      {/* Incoming Orders + Add New Product Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Incoming orders */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-foreground">
              Pesanan Masuk ({incomingStoreOrders.length})
            </h2>
            <span className="text-xs text-muted-foreground">
              Terhubung real-time dengan /checkout
            </span>
          </div>

          {incomingStoreOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <p className="text-sm font-semibold text-foreground">
                Belum ada pesanan masuk untuk toko ini.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Coba beli produk dari {activeStore.name} lewat keranjang &amp;
                checkout terpusat.
              </p>
              <Link
                href={`/toko/${activeStore.slug}`}
                className="mt-4 inline-flex h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
              >
                Buka Etalase Toko
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {incomingStoreOrders.map((entry) => {
                const nextStatus = NEXT_STATUS_MAP[entry.storeOrder.status];
                return (
                  <li
                    key={`${entry.orderId}-${entry.storeOrder.storeId}`}
                    className="rounded-2xl border border-border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-foreground">
                            {entry.orderCode}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_MAP[entry.storeOrder.status]}`}
                          >
                            {getOrderStatusLabel(entry.storeOrder.status)}
                          </span>
                          {entry.isCustom ? (
                            <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-bold text-terracotta">
                              BARU
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Pembeli:{" "}
                          <strong className="text-foreground">
                            {entry.buyerName}
                          </strong>{" "}
                          ({entry.buyerCity}) • {entry.paymentMethod}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {entry.storeOrder.courierName}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                      {entry.storeOrder.items.map((item) => (
                        <li
                          key={`${item.productId}-${item.variantLabel}`}
                          className="flex justify-between gap-2"
                        >
                          <span className="truncate">
                            {item.quantity}x {item.productName} (
                            {item.variantLabel})
                          </span>
                          <span className="shrink-0 font-semibold text-foreground tabular-nums">
                            {formatRupiah(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <span className="tabular-nums text-muted-foreground">
                          Bruto:{" "}
                          <strong className="text-foreground">
                            {formatRupiah(entry.storeOrder.grossSubtotal)}
                          </strong>
                        </span>
                        <span className="tabular-nums text-seller">
                          Komisi 6%: −
                          {formatRupiah(entry.storeOrder.commissionFee)}
                        </span>
                        <span className="tabular-nums font-bold text-primary">
                          Bersih:{" "}
                          {formatRupiah(entry.storeOrder.netSellerAmount)}
                        </span>
                      </div>

                      {entry.isCustom && nextStatus ? (
                        <button
                          type="button"
                          onClick={() =>
                            updateStoreOrderStatus(
                              entry.orderId,
                              activeStore.id,
                              nextStatus
                            )
                          }
                          className="cursor-pointer rounded-full bg-seller px-3.5 py-1.5 text-[11px] font-semibold text-seller-foreground transition-opacity hover:opacity-90"
                        >
                          Ubah ke {getOrderStatusLabel(nextStatus)}
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Add New Product Form */}
        <section
          id="tambah-produk"
          className="scroll-mt-24 rounded-2xl border border-seller/25 bg-card p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-seller">
            <PlusIcon className="h-5 w-5" />
            <h2 className="text-xl font-bold text-foreground">
              Tambah Produk Baru
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Produk langsung disimpan ke{" "}
            <code className="font-mono">localStorage</code> dan langsung tampil
            di etalase{" "}
            <Link
              href={`/toko/${activeStore.slug}`}
              className="font-semibold text-seller underline"
            >
              /toko/{activeStore.slug}
            </Link>{" "}
            serta katalog{" "}
            <Link
              href="/produk"
              className="font-semibold text-seller underline"
            >
              /produk
            </Link>
            .
          </p>

          {createdBanner ? (
            <div className="mt-4 rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-primary">
                <CheckCircleIcon className="h-4 w-4" />
                Produk berhasil ditambahkan ke etalase!
              </p>
              <p className="mt-1 text-foreground">{createdBanner.name}</p>
              <div className="mt-2 flex flex-wrap gap-3 font-semibold text-primary">
                <Link
                  href={`/produk/${createdBanner.slug}`}
                  className="underline"
                >
                  Lihat Halaman Produk
                </Link>
                <Link href={`/toko/${activeStore.slug}`} className="underline">
                  Cek Etalase Toko
                </Link>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleCreateProduct} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="prod-name"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Nama Produk
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Contoh: Kopi Arabika Gayo Honey 250g"
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-seller focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="prod-category"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Kategori
                </label>
                <select
                  id="prod-category"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as CategorySlug)
                  }
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-seller focus:outline-none"
                >
                  {PLATFORM_CONFIG.categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="prod-variant"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Nama Varian Utama
                </label>
                <input
                  id="prod-variant"
                  type="text"
                  value={variantLabel}
                  onChange={(event) => setVariantLabel(event.target.value)}
                  placeholder="Misal: Medium / 250g"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:border-seller focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="prod-price"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Harga (Rp)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  min={1000}
                  required
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground tabular-nums focus:border-seller focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="prod-stock"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Stok
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  min={1}
                  required
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground tabular-nums focus:border-seller focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="prod-weight"
                  className="mb-1 block text-xs font-semibold text-foreground"
                >
                  Berat (g)
                </label>
                <input
                  id="prod-weight"
                  type="number"
                  min={50}
                  required
                  value={weightGram}
                  onChange={(event) => setWeightGram(event.target.value)}
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground tabular-nums focus:border-seller focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="prod-summary"
                className="mb-1 block text-xs font-semibold text-foreground"
              >
                Ringkasan Deskripsi
              </label>
              <textarea
                id="prod-summary"
                rows={2}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                placeholder="Ceritakan bahan, asal daerah, atau keunggulan produk..."
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-seller focus:outline-none"
              />
            </div>

            {/* Live Commission Preview */}
            <div className="rounded-xl border border-seller/20 bg-seller-soft/60 p-3 text-xs">
              <p className="font-semibold text-seller">
                Simulasi Pendapatan per 1 Unit Terjual
              </p>
              <div className="mt-1.5 flex flex-wrap justify-between gap-2 tabular-nums">
                <span className="text-muted-foreground">
                  Komisi 6%:{" "}
                  <strong className="text-seller">
                    {formatRupiah(previewCommission.commissionFee)}
                  </strong>
                </span>
                <span className="text-muted-foreground">
                  Bersih Penjual:{" "}
                  <strong className="text-primary">
                    {formatRupiah(previewCommission.netSellerAmount)}
                  </strong>
                </span>
              </div>
            </div>

            {formError ? (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-seller px-6 text-sm font-bold text-seller-foreground transition-opacity hover:opacity-92"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Terbitkan Produk ke Etalase</span>
            </button>
          </form>
        </section>
      </div>

      {/* Store Product Catalog Management */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
          <h2 className="text-lg font-bold text-foreground">
            Katalog Produk {activeStore.name} ({storeProducts.length})
          </h2>
          <Link
            href={`/toko/${activeStore.slug}`}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Buka Etalase Publik →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 text-right font-semibold">Harga</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Fee 6% / Unit
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  Bersih / Unit
                </th>
                <th className="px-4 py-3 text-right font-semibold">Stok</th>
                <th className="px-6 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {storeProducts.map((product) => {
                const comm = calculateCommission(
                  product.price,
                  PLATFORM_CONFIG.commissionRate
                );
                const isCustom = customProductIds.has(product.id);
                return (
                  <tr key={product.id} className="hover:bg-muted/25">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/produk/${product.slug}`}
                            className="line-clamp-1 font-semibold text-foreground hover:text-primary"
                          >
                            {product.name}
                          </Link>
                          {isCustom ? (
                            <span className="inline-block rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-bold text-terracotta">
                              Ditambahkan di Sesi Ini
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {getCategoryName(product.category)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-foreground tabular-nums">
                      {formatRupiah(product.price)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-seller tabular-nums">
                      {formatRupiah(comm.commissionFee)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-primary tabular-nums">
                      {formatRupiah(comm.netSellerAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-muted-foreground">
                      {product.stock}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {isCustom ? (
                        <button
                          type="button"
                          onClick={() => deleteCustomProduct(product.id)}
                          aria-label={`Hapus ${product.name}`}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-destructive/30 px-2.5 text-xs font-medium text-destructive hover:bg-destructive/10"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          Hapus
                        </button>
                      ) : (
                        <Link
                          href={`/produk/${product.slug}`}
                          className="text-xs font-semibold text-seller hover:underline"
                        >
                          Detail
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
