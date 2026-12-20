"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  useAllProducts,
  useCart,
  useCourierSelections,
  useMarketplaceOrders,
} from "@/app/_hooks/use-marketplace-store";
import { CommissionBreakdown } from "@/app/_components/commission-breakdown";
import {
  COURIERS,
  PLATFORM_CONFIG,
  SEED_STORES,
  calculateCommission,
  calculateEscrowCheckoutSummary,
  formatRupiah,
  groupCartByStore,
} from "@/lib/marketplace";
import type { MarketplaceOrder } from "@/types/marketplace";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  StoreIcon,
} from "@/app/_components/icons";

export function CheckoutClient() {
  const { products } = useAllProducts();
  const { items, addItem, clearCart } = useCart();
  const { selectedCouriers } = useCourierSelections();
  const { recordOrder } = useMarketplaceOrders();

  const [buyerName, setBuyerName] = useState("Raka Pradipta");
  const [buyerCity, setBuyerCity] = useState("Jakarta Selatan");
  const [buyerAddress, setBuyerAddress] = useState(
    "Jl. Kemang Timur No. 42, Mampang Prapatan"
  );
  const [paymentMethodId, setPaymentMethodId] = useState(
    PLATFORM_CONFIG.paymentMethods[0]?.id ?? "qris-nusantara"
  );
  const [formError, setFormError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<MarketplaceOrder | null>(
    null
  );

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

  const activePayment =
    PLATFORM_CONFIG.paymentMethods.find((m) => m.id === paymentMethodId) ??
    PLATFORM_CONFIG.paymentMethods[0];

  const handleLoadSample = () => {
    addItem({
      productId: "prod-01",
      variantId: "v-merah-mengkudu",
      quantity: 1,
    });
    addItem({ productId: "prod-06", variantId: "v-biji-utuh", quantity: 2 });
  };

  const handleSubmitOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!buyerName.trim() || !buyerCity.trim() || !buyerAddress.trim()) {
      setFormError("Lengkapi nama penerima, kota tujuan, dan alamat lengkap.");
      return;
    }
    setFormError("");

    const orderNumber = String(Math.floor(1000 + Math.random() * 9000));
    const dateStamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    const orderCode = `PKN-${dateStamp}-${orderNumber}`;

    const newOrder: MarketplaceOrder = {
      id: `ord-${Date.now()}`,
      orderCode,
      buyerName: buyerName.trim(),
      buyerCity: buyerCity.trim(),
      paymentMethod: activePayment.name,
      createdAt: new Date().toISOString(),
      status: "ESCROW_HELD",
      grandTotal: summary.grandTotal,
      escrowServiceFee: summary.escrowServiceFee,
      storeOrders: groups.map((group) => {
        const settlement = summary.storeSettlements.find(
          (s) => s.storeId === group.store.id
        );
        const commission = calculateCommission(
          group.subtotal,
          PLATFORM_CONFIG.commissionRate
        );
        return {
          storeId: group.store.id,
          storeName: group.store.name,
          courierName: settlement?.courierName ?? "JNE Reguler",
          shippingFee: settlement?.shippingFee ?? 18000,
          grossSubtotal: group.subtotal,
          commissionRate: commission.commissionRate,
          commissionFee: commission.commissionFee,
          netSellerAmount: commission.netSellerAmount,
          status: "ESCROW_HELD",
          items: group.lines.map((line) => ({
            productId: line.productId,
            productName: line.productName,
            variantLabel: line.variantLabel,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          })),
        };
      }),
    };

    recordOrder(newOrder);
    clearCart();
    setConfirmedOrder(newOrder);
  };

  if (confirmedOrder) {
    const totalGross = confirmedOrder.storeOrders.reduce(
      (sum, so) => sum + so.grossSubtotal,
      0
    );
    const totalCommission = confirmedOrder.storeOrders.reduce(
      (sum, so) => sum + so.commissionFee,
      0
    );
    const totalNet = confirmedOrder.storeOrders.reduce(
      (sum, so) => sum + so.netSellerAmount,
      0
    );

    return (
      <div className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-primary/30 bg-card p-6 sm:p-10">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <CheckCircleIcon className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Pembayaran Escrow Berhasil (Simulasi)
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground">
              Pesanan {confirmedOrder.orderCode} Terkonfirmasi
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              1 kali pembayaran sebesar{" "}
              <strong className="text-foreground tabular-nums">
                {formatRupiah(confirmedOrder.grandTotal)}
              </strong>{" "}
              via {confirmedOrder.paymentMethod} berhasil diamankan dan
              diteruskan ke{" "}
              <strong>{confirmedOrder.storeOrders.length} toko</strong>.
            </p>
          </div>
        </div>

        <div className="divide-y divide-border rounded-2xl border border-border bg-background">
          {confirmedOrder.storeOrders.map((so) => (
            <div
              key={so.storeId}
              className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-bold text-foreground">
                  {so.storeName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {so.items.length} produk • Kurir {so.courierName} (
                  {formatRupiah(so.shippingFee)})
                </p>
              </div>
              <div className="text-left text-xs sm:text-right">
                <p className="text-muted-foreground">
                  Komisi 6%:{" "}
                  <span className="font-semibold text-seller tabular-nums">
                    {formatRupiah(so.commissionFee)}
                  </span>
                </p>
                <p className="font-bold text-primary tabular-nums">
                  Bersih Penjual: {formatRupiah(so.netSellerAmount)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <CommissionBreakdown
          grossAmount={totalGross}
          commissionFee={totalCommission}
          netSellerAmount={totalNet}
          commissionRate={PLATFORM_CONFIG.commissionRate}
          title="Rincian Alokasi Dana Escrow"
        />

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/seller"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-seller px-6 text-sm font-semibold text-seller-foreground"
          >
            <StoreIcon className="h-4 w-4" />
            <span>Lihat Pesanan di Seller Center</span>
          </Link>
          <Link
            href="/produk"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <span>Lanjut Belanja</span>
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
        <h2 className="text-xl font-bold text-foreground">
          Belum Ada Item untuk Checkout
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Tambahkan produk dari satu atau beberapa toko untuk mencoba simulasi
          pembayaran terpusat (escrow).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/produk"
            className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground"
          >
            Jelajahi Produk
          </Link>
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex h-11 cursor-pointer items-center rounded-full border border-terracotta/40 bg-terracotta-soft px-6 text-sm font-semibold text-terracotta"
          >
            Muat Contoh 2 Toko
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmitOrder}
      className="grid grid-cols-1 gap-8 lg:grid-cols-12"
    >
      <div className="space-y-6 lg:col-span-7">
        {/* Recipient Info */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold text-foreground">
            1. Alamat Pengiriman Pembeli
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="buyer-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Nama Penerima
              </label>
              <input
                id="buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(event) => setBuyerName(event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="buyer-city"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Kota Tujuan
              </label>
              <input
                id="buyer-city"
                type="text"
                required
                value={buyerCity}
                onChange={(event) => setBuyerCity(event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="buyer-address"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Alamat Lengkap
              </label>
              <textarea
                id="buyer-address"
                required
                rows={2}
                value={buyerAddress}
                onChange={(event) => setBuyerAddress(event.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Multi-store settlement breakdown */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold text-foreground">
            2. Rincian Paket &amp; Ongkir per Toko ({summary.storeCount} Toko)
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Setiap toko mengirimkan paket terpisah sesuai kurir pilihan di
            keranjang, namun dibayar dalam 1 tagihan escrow.
          </p>
          <ul className="mt-4 space-y-3">
            {summary.storeSettlements.map((settlement) => (
              <li
                key={settlement.storeId}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {settlement.storeName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {settlement.itemCount} item • Kurir{" "}
                      {settlement.courierName}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-foreground tabular-nums">
                      Produk {formatRupiah(settlement.subtotal)}
                    </p>
                    <p className="text-muted-foreground tabular-nums">
                      Ongkir {formatRupiah(settlement.shippingFee)}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap justify-between gap-2 border-t border-border pt-2 text-[11px]">
                  <span className="text-seller tabular-nums">
                    Komisi Platform 6%: {formatRupiah(settlement.commissionFee)}
                  </span>
                  <span className="font-semibold text-primary tabular-nums">
                    Hak Bersih Penjual:{" "}
                    {formatRupiah(settlement.netSellerAmount)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Payment method */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold text-foreground">
            3. Metode Pembayaran Terpusat
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PLATFORM_CONFIG.paymentMethods.map((method) => {
              const selected = method.id === paymentMethodId;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethodId(method.id)}
                  className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                    selected
                      ? "border-primary bg-primary-soft/70 ring-2 ring-primary/20"
                      : "border-border bg-background hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {method.name}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {method.group}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {method.description}
                  </p>
                  <p className="mt-1.5 text-[11px] font-medium text-primary">
                    {method.processingNote}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-22 space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">
                1 Tagihan Escrow Terpusat
              </h2>
            </div>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Subtotal Produk ({summary.totalItemCount} item)
                </dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.totalProductSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Total Ongkir ({summary.storeCount} toko)
                </dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.totalShippingFee)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Biaya Layanan Escrow</dt>
                <dd className="font-semibold text-foreground tabular-nums">
                  {formatRupiah(summary.escrowServiceFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <dt className="text-base font-bold text-foreground">
                  Total Pembayaran
                </dt>
                <dd className="text-2xl font-bold text-primary tabular-nums">
                  {formatRupiah(summary.grandTotal)}
                </dd>
              </div>
            </dl>

            {formError ? (
              <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              className="mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-92"
            >
              <span>Bayar Sekarang via {activePayment.group}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
              Simulasi frontend: pesanan langsung tercatat di{" "}
              <code className="font-mono">localStorage</code> dan muncul di
              Seller Center masing-masing toko.
            </p>
          </div>

          <CommissionBreakdown
            compact
            grossAmount={summary.totalProductSubtotal}
            commissionFee={summary.totalCommissionFee}
            netSellerAmount={summary.totalNetSellerAmount}
            commissionRate={PLATFORM_CONFIG.commissionRate}
            title="Distribusi Escrow ke Toko vs Platform"
          />
        </div>
      </aside>
    </form>
  );
}
