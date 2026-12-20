"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { SEED_ORDERS, SEED_PRODUCTS, SEED_STORES } from "@/lib/marketplace";
import type {
  CartItem,
  MarketplaceOrder,
  OrderStatus,
  Product,
} from "@/types/marketplace";

const CART_KEY = "pasarkarya:cart:v1";
const COURIER_KEY = "pasarkarya:couriers:v1";
const ORDERS_KEY = "pasarkarya:orders:v1";
const CUSTOM_PRODUCTS_KEY = "pasarkarya:custom-products:v1";
const ACTIVE_SELLER_KEY = "pasarkarya:active-seller:v1";
const SYNC_EVENT = "pasarkarya-storage-sync";

const EMPTY_ARRAY_JSON = "[]";
const EMPTY_OBJECT_JSON = "{}";
const DEFAULT_SELLER_ID = SEED_STORES[0]?.id ?? "store-tenun-ntt";

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith("pasarkarya:")) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SYNC_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SYNC_EVENT, callback);
  };
}

function readRaw(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeRaw(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
    window.dispatchEvent(new Event(SYNC_EVENT));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function useCart(): {
  items: CartItem[];
  totalCount: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, variantId: string, qty: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(CART_KEY, EMPTY_ARRAY_JSON),
    () => EMPTY_ARRAY_JSON
  );

  const items = useMemo(() => {
    const parsed = safeParseJson<CartItem[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  }, [raw]);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const addItem = useCallback((incoming: CartItem) => {
    const current = safeParseJson<CartItem[]>(
      readRaw(CART_KEY, EMPTY_ARRAY_JSON),
      []
    );
    const next = [...current];
    const idx = next.findIndex(
      (i) =>
        i.productId === incoming.productId && i.variantId === incoming.variantId
    );
    if (idx >= 0) {
      next[idx] = {
        ...next[idx],
        quantity: next[idx].quantity + Math.max(1, incoming.quantity),
      };
    } else {
      next.push({
        ...incoming,
        quantity: Math.max(1, incoming.quantity),
      });
    }
    writeRaw(CART_KEY, JSON.stringify(next));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, variantId: string, qty: number) => {
      const current = safeParseJson<CartItem[]>(
        readRaw(CART_KEY, EMPTY_ARRAY_JSON),
        []
      );
      const next =
        qty <= 0
          ? current.filter(
              (i) => !(i.productId === productId && i.variantId === variantId)
            )
          : current.map((i) =>
              i.productId === productId && i.variantId === variantId
                ? { ...i, quantity: qty }
                : i
            );
      writeRaw(CART_KEY, JSON.stringify(next));
    },
    []
  );

  const removeItem = useCallback((productId: string, variantId: string) => {
    const current = safeParseJson<CartItem[]>(
      readRaw(CART_KEY, EMPTY_ARRAY_JSON),
      []
    );
    const next = current.filter(
      (i) => !(i.productId === productId && i.variantId === variantId)
    );
    writeRaw(CART_KEY, JSON.stringify(next));
  }, []);

  const clearCart = useCallback(() => {
    writeRaw(CART_KEY, EMPTY_ARRAY_JSON);
  }, []);

  return { items, totalCount, addItem, updateQuantity, removeItem, clearCart };
}

export function useCourierSelections(): {
  selectedCouriers: Record<string, string>;
  setStoreCourier: (storeId: string, courierId: string) => void;
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(COURIER_KEY, EMPTY_OBJECT_JSON),
    () => EMPTY_OBJECT_JSON
  );

  const selectedCouriers = useMemo(() => {
    const parsed = safeParseJson<Record<string, string>>(raw, {});
    return parsed && typeof parsed === "object" ? parsed : {};
  }, [raw]);

  const setStoreCourier = useCallback((storeId: string, courierId: string) => {
    const current = safeParseJson<Record<string, string>>(
      readRaw(COURIER_KEY, EMPTY_OBJECT_JSON),
      {}
    );
    writeRaw(COURIER_KEY, JSON.stringify({ ...current, [storeId]: courierId }));
  }, []);

  return { selectedCouriers, setStoreCourier };
}

export function useAllProducts(): {
  products: Product[];
  customProducts: Product[];
  addCustomProduct: (product: Product) => void;
  deleteCustomProduct: (productId: string) => void;
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(CUSTOM_PRODUCTS_KEY, EMPTY_ARRAY_JSON),
    () => EMPTY_ARRAY_JSON
  );

  const customProducts = useMemo(() => {
    const parsed = safeParseJson<Product[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  }, [raw]);

  const products = useMemo(
    () => [...customProducts, ...SEED_PRODUCTS],
    [customProducts]
  );

  const addCustomProduct = useCallback((product: Product) => {
    const current = safeParseJson<Product[]>(
      readRaw(CUSTOM_PRODUCTS_KEY, EMPTY_ARRAY_JSON),
      []
    );
    writeRaw(CUSTOM_PRODUCTS_KEY, JSON.stringify([product, ...current]));
  }, []);

  const deleteCustomProduct = useCallback((productId: string) => {
    const current = safeParseJson<Product[]>(
      readRaw(CUSTOM_PRODUCTS_KEY, EMPTY_ARRAY_JSON),
      []
    );
    const next = current.filter((p) => p.id !== productId);
    writeRaw(CUSTOM_PRODUCTS_KEY, JSON.stringify(next));
  }, []);

  return { products, customProducts, addCustomProduct, deleteCustomProduct };
}

export function useMarketplaceOrders(): {
  orders: MarketplaceOrder[];
  customOrders: MarketplaceOrder[];
  recordOrder: (order: MarketplaceOrder) => void;
  updateStoreOrderStatus: (
    orderId: string,
    storeId: string,
    nextStatus: OrderStatus
  ) => void;
} {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(ORDERS_KEY, EMPTY_ARRAY_JSON),
    () => EMPTY_ARRAY_JSON
  );

  const customOrders = useMemo(() => {
    const parsed = safeParseJson<MarketplaceOrder[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
  }, [raw]);

  const orders = useMemo(
    () => [...customOrders, ...SEED_ORDERS],
    [customOrders]
  );

  const recordOrder = useCallback((order: MarketplaceOrder) => {
    const current = safeParseJson<MarketplaceOrder[]>(
      readRaw(ORDERS_KEY, EMPTY_ARRAY_JSON),
      []
    );
    writeRaw(ORDERS_KEY, JSON.stringify([order, ...current]));
  }, []);

  const updateStoreOrderStatus = useCallback(
    (orderId: string, storeId: string, nextStatus: OrderStatus) => {
      const current = safeParseJson<MarketplaceOrder[]>(
        readRaw(ORDERS_KEY, EMPTY_ARRAY_JSON),
        []
      );
      const existsInCustom = current.some((o) => o.id === orderId);
      if (!existsInCustom) {
        return;
      }
      const next = current.map((order) => {
        if (order.id !== orderId) return order;
        const updatedStoreOrders = order.storeOrders.map((so) =>
          so.storeId === storeId ? { ...so, status: nextStatus } : so
        );
        return { ...order, storeOrders: updatedStoreOrders };
      });
      writeRaw(ORDERS_KEY, JSON.stringify(next));
    },
    []
  );

  return { orders, customOrders, recordOrder, updateStoreOrderStatus };
}

export function useActiveSellerStore(): {
  activeStoreId: string;
  setActiveStoreId: (storeId: string) => void;
} {
  const activeStoreId = useSyncExternalStore(
    subscribe,
    () => readRaw(ACTIVE_SELLER_KEY, DEFAULT_SELLER_ID),
    () => DEFAULT_SELLER_ID
  );

  const setActiveStoreId = useCallback((storeId: string) => {
    writeRaw(ACTIVE_SELLER_KEY, storeId);
  }, []);

  return { activeStoreId, setActiveStoreId };
}
