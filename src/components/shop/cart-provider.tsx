"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { addLine, cartCount, removeLine, setQuantity } from "@/lib/shop/cart";
import { getCartSnapshot, getServerCartSnapshot, subscribeCart, writeCart } from "@/lib/shop/cart-store";
import type { CartLine } from "@/lib/shop/types";

type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (input: Omit<CartLine, "key">) => void;
  setQty: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const noopSubscribe = () => () => {};

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      ready,
      add: (input) => writeCart(addLine(getCartSnapshot(), input)),
      setQty: (key, q) => writeCart(setQuantity(getCartSnapshot(), key, q)),
      remove: (key) => writeCart(removeLine(getCartSnapshot(), key)),
      clear: () => writeCart([]),
    }),
    [lines, ready],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
