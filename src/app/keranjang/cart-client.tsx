"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  useAllProducts,
  useCart,
  useCourierSelections,
} from "@/app/_hooks/use-marketplace-store";
import { StoreBadge } from "@/app/_components/store-badge";
import { CommissionBreakdown } from "@/app/_components/commission-breakdown";
import {
  COURIERS,
  PLATFORM_CONFIG,
  SEED_STORES,
  calculateEscrowCheckoutSummary,
  calculateShippingCost,
  formatRupiah,
  getAvailableCouriersForStore,
  groupCartByStore,
} from "@/lib/marketplace";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
  TruckIcon,
} from "@/app/_components/icons";

export function CartClient() {
  const { products } = useAllProducts();
  const { items, addItem, updateQuantity, removeItem } = useCart();
  const { selectedCouriers, setStoreCourier } = useCourierSelections();

  const groups = useMemo(
    () => groupCartByStore(items, SEED_STORES, products),
    [items, products]
  );

  const summary = useMemo(
    () =>
      calculateEscrowCheckoutSummary(
        groups,
        selectedCouriers,
        COURIERS,
        PLATFORM_CONFIG.escrowServiceFee,
        PLATFORM_CONFIG.commissionRate
      ),
    [groups, selectedCouriers]
  );

  const handleLoadSampleCart = () => {
    addItem({
      productId: "prod-01",
      variantId: "v-merah-mengkudu",
      quantity: 1,
    });
    addItem({ productId: "prod-06", variantId: "v-biji-utuh", quantity: 2 });
    addItem({ productId: "prod-04", variantId: "v-terakota-26", quantity: 1 });
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center sm:p-16">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          Keranjang Multi-Toko Anda Masih Kosong
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Tambahkan produk dari beberapa toko lokal berbeda. Keranjang akan
          otomatis mengelompokkannya per toko dengan pilihan kurir
          masing-masing.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            <span>Eksplorasi Produk</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={handleLoadSampleCart}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-terracotta/40 bg-terracotta-soft px-6 text-sm font-semibold text-terracotta hover:bg-terracotta hover:text-terracotta-foreground"
          >
            Isi Contoh 3 Toko Sekaligus
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Store-Grouped Cart Items */}
      <div className="space-y-6 lg:col-span-8">
        <div className="flex items-center justify-between rounded-2xl border border-primary/20 bg-primary-soft/60 px-4 py-3 text-xs font-medium text-primary sm:text-sm">
          <span>
            Belanja dari <strong>{summary.storeCount} toko</strong> (
            {summary.totalItemCount} item) — digabung dalam{" "}
            <strong>1 kali checkout terpusat</strong>.
          </span>
          <Link href="/produk" className="shrink-0 font-semibold underline">
            + Tambah barang
          </Link>
        </div>

        {groups.map((group) => {
          const storeCouriers = getAvailableCouriersForStore(
            group.store,
            COURIERS
          );
          const chosenId = selectedCouriers[group.store.id];
          const activeCourier =
            storeCouriers.find((c) => c.id === chosenId) ?? storeCouriers[0];
          const shippingFee = calculateShippingCost(
            group.totalWeightGram,
            activeCourier
          );

          return (
            <section
              key={group.store.id}
              className="overflow-hidden rounded-2xl border border-border bg-card"
            >
              {/* Store Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-3.5">
                <StoreBadge store={group.store} />
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  Total berat {(group.totalWeightGram / 1000).toFixed(2)} kg
                </span>
              </div>

              {/* Lines */}
              <ul className="divide-y divide-border">
                {group.lines.map((line) => (
                  <li
                    key={`${line.productId}-${line.variantId}`}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/produk/${line.productSlug}`}
                      className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <Image
                        src={line.image}
                        alt={line.productName}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/produk/${line.productSlug}`}
                        className="line-clamp-1 text-sm font-semibold text-foreground hover:text-primary sm:text-base"
                      >
                        {line.productName}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Varian: {line.variantLabel} • {line.weightGram}g
                      </p>
                      <p className="mt-1.5 text-sm font-bold text-primary tabular-nums">
                        {formatRupiah(line.unitPrice)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex items-center gap-2">
                        <div className="inline-flex items-center rounded-full border border-input bg-background">
                          <button
                            type="button"
                            aria-label={`Kurangi ${line.productName}`}
                            onClick={() =>
                              updateQuantity(
                                line.productId,
                                line.variantId,
                                line.quantity - 1
                              )
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-l-full hover:bg-muted"
                          >
                            <MinusIcon className="h-3 w-3" />
                          </button>
                          <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah ${line.productName}`}
                            onClick={() =>
                              updateQuantity(
                                line.productId,
                                line.variantId,
                                Math.min(line.stock, line.quantity + 1)
                              )
                            }
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-r-full hover:bg-muted"
                          >
                            <PlusIcon className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Hapus ${line.productName}`}
                          onClick={() =>
                            removeItem(line.productId, line.variantId)
                          }
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-foreground tabular-nums">
                        {formatRupiah(line.lineTotal)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Per-store Courier & Subtotal Footer */}
              <div className="flex flex-col justify-between gap-4 border-t border-border bg-muted/25 px-5 py-4 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor={`courier-${group.store.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground"
                  >
                    <TruckIcon className="h-4 w-4 text-primary" />
                    Kurir Toko:
                  </label>
                  <select
                    id={`courier-${group.store.id}`}
                    value={activeCourier.id}
                    onChange={(event) =>
                      setStoreCourier(group.store.id, event.target.value)
                    }
                    className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
                  >
                    {storeCouriers.map((courier) => (
                      <option key={courier.id} value={courier.id}>
                        {courier.name} — {courier.etaDays} (
                        {formatRupiah(
                          calculateShippingCost(group.totalWeightGram, courier)
                        )}
                        )
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-4 text-xs sm:text-sm">
                  <span className="text-muted-foreground">
                    Ongkir:{" "}
                    <strong className="text-foreground tabular-nums">
                      {formatRupiah(shippingFee)}
                    </strong>
                  </span>
                  <span className="text-muted-foreground">
                    Subtotal Toko:{" "}
                    <strong className="text-foreground tabular-nums">
                      {formatRupiah(group.subtotal + shippingFee)}
                    </strong>
                  </span>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Centralized Escrow Summary */}
      <aside className="lg:col-span-4">
        <div className="sticky top-22 space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheckIcon className="h-5 w-5" />
              <h2 className="text-lg font-bold text-foreground">
                Ringkasan Escrow Terpusat
              </h2>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  Total Produk ({summary.totalItemCount} item)
                </dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.totalProductSubtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  Total Ongkir ({summary.storeCount} toko)
                </dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.totalShippingFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">
                  Biaya Layanan Escrow (1x)
                </dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.escrowServiceFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3">
                <dt className="font-bold text-foreground">Total Bayar</dt>
                <dd className="text-xl font-bold text-primary tabular-nums">
                  {formatRupiah(summary.grandTotal)}
                </dd>
              </div>
            </dl>

            <Link
              href="/checkout"
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-92"
            >
              <span>Lanjut ke Checkout Terpusat</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <CommissionBreakdown
            compact
            grossAmount={summary.totalProductSubtotal}
            commissionFee={summary.totalCommissionFee}
            netSellerAmount={summary.totalNetSellerAmount}
            commissionRate={PLATFORM_CONFIG.commissionRate}
            title="Transparansi Komisi Ekosistem"
          />
        </div>
      </aside>
    </div>
  );
}
