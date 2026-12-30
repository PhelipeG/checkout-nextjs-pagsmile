import type { Product } from "@/data/products";

import type { CartItem } from "./payment/types";

export const MAX_QUANTITY = 10;

export function addItem(cart: CartItem[], product: Product): CartItem[] {
  const existing = cart.find((i) => i.id === product.id);
  if (!existing) {
    return [
      ...cart,
      { id: product.id, name: product.name, priceCents: product.priceCents, quantity: 1 },
    ];
  }
  return setQuantity(cart, product.id, existing.quantity + 1);
}

/** Quantidade 0 (ou menos) remove o item; acima de MAX_QUANTITY é limitada. */
export function setQuantity(cart: CartItem[], id: string, quantity: number): CartItem[] {
  if (quantity <= 0) return removeItem(cart, id);
  const safe = Math.min(Math.floor(quantity), MAX_QUANTITY);
  return cart.map((i) => (i.id === id ? { ...i, quantity: safe } : i));
}

export function removeItem(cart: CartItem[], id: string): CartItem[] {
  return cart.filter((i) => i.id !== id);
}

export function totalCents(cart: CartItem[]): number {
  return cart.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
}
