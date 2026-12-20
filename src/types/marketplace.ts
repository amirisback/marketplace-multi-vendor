export type CategorySlug =
  | "tenun-tekstil"
  | "keramik-dekorasi"
  | "kuliner-kopi"
  | "kriya-anyaman"
  | "fashion-batik"
  | "rempah-herbal";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  description: string;
  accent: string;
}

export interface Store {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  city: string;
  province: string;
  specialty: CategorySlug;
  rating: number;
  reviewCount: number;
  verified: boolean;
  joinedYear: number;
  responseRate: number;
  monogram: string;
  brandColor: string;
  banner: string;
  courierIds: string[];
}

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  storeId: string;
  name: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  stock: number;
  weightGram: number;
  image: string;
  summary: string;
  description: string;
  specs: Record<string, string>;
  variants: ProductVariant[];
  reviews: ProductReview[];
  featured?: boolean;
  createdAt?: string;
}

export interface Courier {
  id: string;
  name: string;
  service: string;
  etaDays: string;
  baseRatePerKg: number;
  badge: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  group: "QRIS" | "Virtual Account" | "E-Wallet";
  description: string;
  processingNote: string;
}

export interface PlatformConfig {
  platformName: string;
  commissionRate: number;
  escrowServiceFee: number;
  settlementDays: number;
  categories: CategoryInfo[];
  paymentMethods: PaymentMethod[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartLineDetail {
  productId: string;
  productSlug: string;
  productName: string;
  image: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  weightGram: number;
  lineWeightGram: number;
  stock: number;
}

export interface CartStoreGroup {
  store: Store;
  lines: CartLineDetail[];
  subtotal: number;
  totalItems: number;
  totalWeightGram: number;
}

export interface CommissionBreakdownResult {
  grossAmount: number;
  commissionRate: number;
  commissionFee: number;
  netSellerAmount: number;
}

export interface EscrowStoreSettlement {
  storeId: string;
  storeName: string;
  storeSlug: string;
  courierId: string;
  courierName: string;
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  commissionFee: number;
  netSellerAmount: number;
}

export interface EscrowCheckoutSummary {
  storeSettlements: EscrowStoreSettlement[];
  totalProductSubtotal: number;
  totalShippingFee: number;
  escrowServiceFee: number;
  grandTotal: number;
  totalCommissionFee: number;
  totalNetSellerAmount: number;
  storeCount: number;
  totalItemCount: number;
}

export type OrderStatus = "ESCROW_HELD" | "PACKED" | "SHIPPED" | "COMPLETED";

export interface MarketplaceOrderItem {
  productId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface MarketplaceOrder {
  id: string;
  orderCode: string;
  buyerName: string;
  buyerCity: string;
  paymentMethod: string;
  createdAt: string;
  status: OrderStatus;
  grandTotal: number;
  escrowServiceFee: number;
  storeOrders: Array<{
    storeId: string;
    storeName: string;
    courierName: string;
    shippingFee: number;
    grossSubtotal: number;
    commissionRate: number;
    commissionFee: number;
    netSellerAmount: number;
    status: OrderStatus;
    items: MarketplaceOrderItem[];
  }>;
}

export interface ProductFilterOptions {
  query?: string;
  category?: string;
  city?: string;
  storeSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: "popular" | "newest" | "price-asc" | "price-desc" | "rating";
}

export interface SellerDashboardMetrics {
  storeId: string;
  grossSales: number;
  commissionFee: number;
  netSellerBalance: number;
  totalOrders: number;
  pendingOrders: number;
  activeProducts: number;
  commissionRate: number;
}
