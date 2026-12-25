"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, ProductFormatKey } from "@/types/store";

const STORAGE_KEY = "cold_case_store_cart_v1";

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  totalItems: number;
  subtotalCents: number;
  hasPhysical: boolean;
  hasDigital: boolean;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, format: ProductFormatKey, quantity: number) => void;
  removeItem: (productId: string, format: ProductFormatKey) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalCents = items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
    const hasPhysical = items.some((i) => i.format === "physical");
    const hasDigital = items.some((i) => i.format === "digital");

    return {
      items,
      hydrated,
      totalItems,
      subtotalCents,
      hasPhysical,
      hasDigital,
      addItem: (newItem, quantity = 1) => {
        setItems((prev) => {
          const idx = prev.findIndex(
            (i) => i.productId === newItem.productId && i.format === newItem.format
          );
          if (idx > -1) {
            const copy = [...prev];
            copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
            return copy;
          }
          return [...prev, { ...newItem, quantity }];
        });
      },
      updateQuantity: (productId, format, quantity) => {
        setItems((prev) => {
          if (quantity <= 0) {
            return prev.filter((i) => !(i.productId === productId && i.format === format));
          }
          return prev.map((i) =>
            i.productId === productId && i.format === format ? { ...i, quantity } : i
          );
        });
      },
      removeItem: (productId, format) => {
        setItems((prev) =>
          prev.filter((i) => !(i.productId === productId && i.format === format))
        );
      },
      clearCart: () => setItems([]),
    };
  }, [items, hydrated]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
