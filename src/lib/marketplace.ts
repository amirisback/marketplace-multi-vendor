import storesJson from "@/data/stores.json";
import productsJson from "@/data/products.json";
import couriersJson from "@/data/couriers.json";
import platformConfigJson from "@/data/platform-config.json";
import ordersJson from "@/data/orders.json";
import type {
  CartItem,
  CartStoreGroup,
  CommissionBreakdownResult,
  Courier,
  EscrowCheckoutSummary,
  EscrowStoreSettlement,
  MarketplaceOrder,
  PlatformConfig,
  Product,
  ProductFilterOptions,
  SellerDashboardMetrics,
  Store,
} from "@/types/marketplace";

export const SEED_STORES: Store[] = storesJson as Store[];
export const SEED_PRODUCTS: Product[] = productsJson.map((item) => {
  const specs: Record<string, string> = {};
  for (const [key, value] of Object.entries(item.specs)) {
    if (typeof value === "string") {
      specs[key] = value;
    }
  }
  return {
    ...item,
    category: item.category as Product["category"],
    specs,
  };
});
export const COURIERS: Courier[] = couriersJson as Courier[];
export const PLATFORM_CONFIG: PlatformConfig =
  platformConfigJson as PlatformConfig;
export const SEED_ORDERS: MarketplaceOrder[] = ordersJson as MarketplaceOrder[];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getStoreById(
  storeId: string,
  stores: Store[] = SEED_STORES
): Store | undefined {
  return stores.find((store) => store.id === storeId);
}

export function getStoreBySlug(
  slug: string,
  stores: Store[] = SEED_STORES
): Store | undefined {
  return stores.find((store) => store.slug === slug);
}

export function getProductBySlug(
  slug: string,
  products: Product[] = SEED_PRODUCTS
): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getCategoryName(slug: string): string {
  const found = PLATFORM_CONFIG.categories.find((cat) => cat.slug === slug);
  return found ? found.name : slug;
}

export function getAvailableCouriersForStore(
  store: Store,
  couriers: Courier[] = COURIERS
): Courier[] {
  const filtered = couriers.filter((courier) =>
    store.courierIds.includes(courier.id)
  );
  return filtered.length > 0 ? filtered : couriers.slice(0, 2);
}

export function getUniqueStoreCities(stores: Store[] = SEED_STORES): string[] {
  return Array.from(new Set(stores.map((store) => store.city))).sort();
}

export function calculateCommission(
  grossAmount: number,
  commissionRate: number = PLATFORM_CONFIG.commissionRate
): CommissionBreakdownResult {
  const safeGross = Math.max(0, Math.round(grossAmount));
  const safeRate = Math.min(Math.max(commissionRate, 0), 1);
  const commissionFee = Math.round(safeGross * safeRate);
  const netSellerAmount = safeGross - commissionFee;

  return {
    grossAmount: safeGross,
    commissionRate: safeRate,
    commissionFee,
    netSellerAmount,
  };
}

export function calculateShippingCost(
  weightGram: number,
  courier: Courier
): number {
  const kgUnits = Math.max(1, Math.ceil(Math.max(weightGram, 1) / 1000));
  return kgUnits * courier.baseRatePerKg;
}

export function groupCartByStore(
  items: CartItem[],
  stores: Store[] = SEED_STORES,
  products: Product[] = SEED_PRODUCTS
): CartStoreGroup[] {
  const groupMap = new Map<string, CartStoreGroup>();

  for (const item of items) {
    if (item.quantity <= 0) continue;

    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;

    const store = stores.find((s) => s.id === product.storeId);
    if (!store) continue;

    const variant =
      product.variants.find((v) => v.id === item.variantId) ??
      product.variants[0];

    const unitPrice = product.price + (variant ? variant.priceDelta : 0);
    const maxStock = variant ? variant.stock : product.stock;
    const clampedQty = Math.min(item.quantity, Math.max(1, maxStock));
    const lineTotal = unitPrice * clampedQty;
    const lineWeightGram = product.weightGram * clampedQty;

    const existing = groupMap.get(store.id);
    const line = {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      image: product.image,
      variantId: variant ? variant.id : "default",
      variantLabel: variant ? variant.label : "Standar",
      unitPrice,
      quantity: clampedQty,
      lineTotal,
      weightGram: product.weightGram,
      lineWeightGram,
      stock: maxStock,
    };

    if (existing) {
      existing.lines.push(line);
      existing.subtotal += lineTotal;
      existing.totalItems += clampedQty;
      existing.totalWeightGram += lineWeightGram;
    } else {
      groupMap.set(store.id, {
        store,
        lines: [line],
        subtotal: lineTotal,
        totalItems: clampedQty,
        totalWeightGram: lineWeightGram,
      });
    }
  }

  return Array.from(groupMap.values());
}

export function calculateEscrowCheckoutSummary(
  groups: CartStoreGroup[],
  selectedCourierByStore: Record<string, string>,
  couriers: Courier[] = COURIERS,
  escrowServiceFee: number = PLATFORM_CONFIG.escrowServiceFee,
  commissionRate: number = PLATFORM_CONFIG.commissionRate
): EscrowCheckoutSummary {
  const storeSettlements: EscrowStoreSettlement[] = [];
  let totalProductSubtotal = 0;
  let totalShippingFee = 0;
  let totalCommissionFee = 0;
  let totalNetSellerAmount = 0;
  let totalItemCount = 0;

  for (const group of groups) {
    const storeCouriers = getAvailableCouriersForStore(group.store, couriers);
    const chosenId = selectedCourierByStore[group.store.id];
    const courier =
      storeCouriers.find((c) => c.id === chosenId) ?? storeCouriers[0];

    const shippingFee = calculateShippingCost(group.totalWeightGram, courier);
    const commission = calculateCommission(group.subtotal, commissionRate);

    storeSettlements.push({
      storeId: group.store.id,
      storeName: group.store.name,
      storeSlug: group.store.slug,
      courierId: courier.id,
      courierName: courier.name,
      itemCount: group.totalItems,
      subtotal: group.subtotal,
      shippingFee,
      commissionFee: commission.commissionFee,
      netSellerAmount: commission.netSellerAmount,
    });

    totalProductSubtotal += group.subtotal;
    totalShippingFee += shippingFee;
    totalCommissionFee += commission.commissionFee;
    totalNetSellerAmount += commission.netSellerAmount;
    totalItemCount += group.totalItems;
  }

  const effectiveServiceFee =
    storeSettlements.length > 0 ? escrowServiceFee : 0;
  const grandTotal =
    totalProductSubtotal + totalShippingFee + effectiveServiceFee;

  return {
    storeSettlements,
    totalProductSubtotal,
    totalShippingFee,
    escrowServiceFee: effectiveServiceFee,
    grandTotal,
    totalCommissionFee,
    totalNetSellerAmount,
    storeCount: storeSettlements.length,
    totalItemCount,
  };
}

export function filterAndSortProducts(
  products: Product[],
  stores: Store[],
  filters: ProductFilterOptions
): Product[] {
  const storeById = new Map(stores.map((s) => [s.id, s]));
  const query = filters.query?.trim().toLowerCase() ?? "";

  const matched = products.filter((product) => {
    const store = storeById.get(product.storeId);

    if (query) {
      const haystack = [
        product.name,
        product.summary,
        product.category,
        store?.name ?? "",
        store?.city ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (
      filters.category &&
      filters.category !== "all" &&
      product.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.city &&
      filters.city !== "all" &&
      store?.city !== filters.city
    ) {
      return false;
    }

    if (
      filters.storeSlug &&
      filters.storeSlug !== "all" &&
      store?.slug !== filters.storeSlug
    ) {
      return false;
    }

    if (
      typeof filters.minPrice === "number" &&
      product.price < filters.minPrice
    ) {
      return false;
    }

    if (
      typeof filters.maxPrice === "number" &&
      product.price > filters.maxPrice
    ) {
      return false;
    }

    if (
      typeof filters.minRating === "number" &&
      filters.minRating > 0 &&
      product.rating < filters.minRating
    ) {
      return false;
    }

    return true;
  });

  const sorted = [...matched];
  switch (filters.sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      sorted.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
      );
      break;
    case "newest":
      sorted.sort((a, b) =>
        (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
      );
      break;
    case "popular":
    default:
      sorted.sort((a, b) => b.soldCount - a.soldCount);
      break;
  }

  return sorted;
}

export function calculateSellerDashboardMetrics(
  orders: MarketplaceOrder[],
  products: Product[],
  storeId: string,
  commissionRate: number = PLATFORM_CONFIG.commissionRate
): SellerDashboardMetrics {
  let grossSales = 0;
  let commissionFee = 0;
  let netSellerBalance = 0;
  let totalOrders = 0;
  let pendingOrders = 0;

  for (const order of orders) {
    for (const storeOrder of order.storeOrders) {
      if (storeOrder.storeId !== storeId) continue;
      totalOrders += 1;
      grossSales += storeOrder.grossSubtotal;
      commissionFee += storeOrder.commissionFee;
      netSellerBalance += storeOrder.netSellerAmount;
      if (
        storeOrder.status === "ESCROW_HELD" ||
        storeOrder.status === "PACKED"
      ) {
        pendingOrders += 1;
      }
    }
  }

  const activeProducts = products.filter((p) => p.storeId === storeId).length;

  return {
    storeId,
    grossSales,
    commissionFee,
    netSellerBalance,
    totalOrders,
    pendingOrders,
    activeProducts,
    commissionRate,
  };
}

export function getOrderStatusLabel(
  status: MarketplaceOrder["status"]
): string {
  switch (status) {
    case "ESCROW_HELD":
      return "Dana Ditahan (Escrow)";
    case "PACKED":
      return "Sedang Dikemas";
    case "SHIPPED":
      return "Dalam Pengiriman";
    case "COMPLETED":
      return "Selesai & Cair";
  }
}
