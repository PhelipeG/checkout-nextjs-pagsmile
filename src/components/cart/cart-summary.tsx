import { ShoppingCart, Trash2 } from "lucide-react";

import { cardClass, sectionTitleClass } from "@/components/ui/styles";
import type { CartItem } from "@/domain/cart";
import { formatBRL } from "@/domain/money";

import { QuantityInput } from "./quantity-input";

type Props = {
  items: CartItem[];
  totalCents: number;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
};

export function CartSummary({ items, totalCents, onQuantityChange, onRemove, disabled }: Props) {
  return (
    <section id="carrinho" aria-labelledby="cart-title" className={`${cardClass} scroll-mt-20`}>
      <h2 id="cart-title" className={`${sectionTitleClass} mb-3`}>
        <ShoppingCart aria-hidden="true" className="size-5 text-indigo-600" />
        Carrinho
      </h2>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-600">
          Seu carrinho está vazio. Adicione um produto para continuar.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id} className="py-3 first:pt-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-slate-600">{formatBRL(item.priceCents)} cada</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  disabled={disabled}
                  aria-label={`Remover ${item.name}`}
                  title="Remover"
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-red-700 disabled:opacity-50"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <label className="sr-only" htmlFor={`qty-${item.id}`}>
                  Quantidade de {item.name}
                </label>
                <QuantityInput
                  id={`qty-${item.id}`}
                  name={item.name}
                  quantity={item.quantity}
                  disabled={disabled}
                  onChange={(quantity) => onQuantityChange(item.id, quantity)}
                />
                <span className="font-semibold">{formatBRL(item.priceCents * item.quantity)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-bold">
        <span>Total</span>
        <span>{formatBRL(totalCents)}</span>
      </p>
    </section>
  );
}
