"use client";

import { toast } from "sonner";

import { MAX_QUANTITY } from "@/domain/cart";
import type { Product } from "@/domain/product";

import { useCartStore } from "./cart-store";

// Um toast por produto: cliques seguidos atualizam o aviso em vez de empilhar vários.
const toastId = (productId: string) => `cart-${productId}`;

const findItem = (id: string) => useCartStore.getState().items.find((i) => i.id === id);

/** Operações do carrinho com o aviso correspondente. */
export function useCartActions() {
  function add(product: Product) {
    const id = toastId(product.id);
    if (findItem(product.id)?.quantity === MAX_QUANTITY) {
      toast.warning(`Limite de ${MAX_QUANTITY} unidades de ${product.name}`, { id });
      return;
    }
    useCartStore.getState().add(product);
    toast.success(`${product.name} adicionado ao carrinho`, {
      id,
      description: `Quantidade: ${findItem(product.id)?.quantity}`,
    });
  }

  function remove(productId: string) {
    const item = findItem(productId);
    if (!item) return;
    useCartStore.getState().remove(productId);
    toast.info(`${item.name} removido do carrinho`, { id: toastId(productId), description: "" });
  }

  function changeQuantity(productId: string, quantity: number) {
    if (quantity <= 0) return remove(productId);
    const item = findItem(productId);
    if (!item || item.quantity === quantity) return;
    useCartStore.getState().setQuantity(productId, quantity);
    const id = toastId(productId);
    if (quantity > MAX_QUANTITY) {
      toast.warning(`Limite de ${MAX_QUANTITY} unidades de ${item.name}`, { id, description: "" });
    } else {
      toast.success(`Quantidade de ${item.name} atualizada`, {
        id,
        description: `Quantidade: ${findItem(productId)?.quantity}`,
      });
    }
  }

  return { add, remove, changeQuantity };
}
