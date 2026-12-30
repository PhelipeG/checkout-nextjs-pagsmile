"use client";

import { ShoppingCart } from "lucide-react";

import { useCartStore } from "@/application/cart/cart-store";
import { countItems } from "@/domain/cart";

/** Atalho para o carrinho: no celular ele fica abaixo de todos os produtos. */
export function CartButton() {
  const count = useCartStore((s) => countItems(s.items));

  return (
    <a
      href="#carrinho"
      aria-label={`Ver carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
      className="relative grid size-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <ShoppingCart aria-hidden="true" className="size-5" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-indigo-600 px-1 text-xs font-semibold text-white">
          {count}
        </span>
      )}
    </a>
  );
}
