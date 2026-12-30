import { create } from "zustand";

import { addItem, type CartItem, removeItem, setQuantity } from "@/domain/cart";
import type { Product } from "@/domain/product";

type CartStore = {
  items: CartItem[];
  add: (product: Product) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartStore>()((set) => ({
  items: [],
  add: (product) => set((s) => ({ items: addItem(s.items, product) })),
  setQuantity: (id, quantity) => set((s) => ({ items: setQuantity(s.items, id, quantity) })),
  remove: (id) => set((s) => ({ items: removeItem(s.items, id) })),
  clear: () => set({ items: [] }),
}));
