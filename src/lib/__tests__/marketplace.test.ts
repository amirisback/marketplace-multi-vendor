import { describe, it, expect } from "vitest";
import {
  COURIERS,
  PLATFORM_CONFIG,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_STORES,
  calculateCommission,
  calculateEscrowCheckoutSummary,
  calculateSellerDashboardMetrics,
  calculateShippingCost,
  filterAndSortProducts,
  groupCartByStore,
  slugify,
} from "../marketplace";

describe("Multi-Vendor Marketplace Business Logic", () => {
  it("calculates 6% platform commission and net seller amount accurately", () => {
    const result = calculateCommission(250000, 0.06);
    expect(result.grossAmount).toBe(250000);
    expect(result.commissionRate).toBe(0.06);
    expect(result.commissionFee).toBe(15000);
    expect(result.netSellerAmount).toBe(235000);
  });

  it("groups multi-vendor cart items automatically by store", () => {
    const groups = groupCartByStore(
      [
        { productId: "prod-01", variantId: "v-merah-mengkudu", quantity: 1 },
        { productId: "prod-02", variantId: "v-soga-emas", quantity: 2 },
        { productId: "prod-06", variantId: "v-biji-utuh", quantity: 3 },
      ],
      SEED_STORES,
      SEED_PRODUCTS
    );

    expect(groups.length).toBe(2);

    const tenunGroup = groups.find((g) => g.store.id === "store-tenun-ntt");
    expect(tenunGroup).toBeDefined();
    expect(tenunGroup?.lines.length).toBe(2);
    expect(tenunGroup?.totalItems).toBe(3);
    expect(tenunGroup?.subtotal).toBe(245000 + 315000 * 2);

    const kopiGroup = groups.find((g) => g.store.id === "store-kopi-gayo");
    expect(kopiGroup).toBeDefined();
    expect(kopiGroup?.subtotal).toBe(98000 * 3);
  });

  it("calculates shipping fee rounded up per kilogram", () => {
    const jne = COURIERS.find((c) => c.id === "jne-reg")!;
    expect(calculateShippingCost(350, jne)).toBe(jne.baseRatePerKg);
    expect(calculateShippingCost(1400, jne)).toBe(jne.baseRatePerKg * 2);
  });

  it("computes single-payment escrow checkout summary across multiple stores", () => {
    const groups = groupCartByStore(
      [
        { productId: "prod-01", variantId: "v-merah-mengkudu", quantity: 1 },
        { productId: "prod-06", variantId: "v-biji-utuh", quantity: 2 },
      ],
      SEED_STORES,
      SEED_PRODUCTS
    );

    const summary = calculateEscrowCheckoutSummary(
      groups,
      {
        "store-tenun-ntt": "jne-reg",
        "store-kopi-gayo": "sicepat-best",
      },
      COURIERS,
      PLATFORM_CONFIG.escrowServiceFee,
      0.06
    );

    expect(summary.storeCount).toBe(2);
    expect(summary.totalProductSubtotal).toBe(245000 + 196000);
    expect(summary.totalShippingFee).toBe(18000 + 26000);
    expect(summary.escrowServiceFee).toBe(2500);
    expect(summary.grandTotal).toBe(441000 + 44000 + 2500);
    expect(summary.totalCommissionFee + summary.totalNetSellerAmount).toBe(
      summary.totalProductSubtotal
    );
  });

  it("filters and sorts products by query, category, city, and price", () => {
    const filtered = filterAndSortProducts(SEED_PRODUCTS, SEED_STORES, {
      category: "kuliner-kopi",
      city: "Takengon",
      sort: "price-asc",
    });

    expect(filtered.length).toBeGreaterThanOrEqual(2);
    expect(filtered[0]!.price).toBeLessThanOrEqual(filtered[1]!.price);

    const searchResult = filterAndSortProducts(SEED_PRODUCTS, SEED_STORES, {
      query: "laweyan",
    });
    expect(searchResult.every((p) => p.storeId === "store-batik-laweyan")).toBe(
      true
    );
  });

  it("computes Seller Center dashboard metrics per active store", () => {
    const metrics = calculateSellerDashboardMetrics(
      SEED_ORDERS,
      SEED_PRODUCTS,
      "store-tenun-ntt",
      0.06
    );

    expect(metrics.grossSales).toBe(245000);
    expect(metrics.commissionFee).toBe(14700);
    expect(metrics.netSellerBalance).toBe(230300);
    expect(metrics.totalOrders).toBe(1);
    expect(metrics.pendingOrders).toBe(1);
    expect(metrics.activeProducts).toBe(3);
  });

  it("creates clean URL slugs for newly created seller products", () => {
    expect(slugify("Cangkir Kopi Tanah Liat #01!")).toBe(
      "cangkir-kopi-tanah-liat-01"
    );
  });
});
