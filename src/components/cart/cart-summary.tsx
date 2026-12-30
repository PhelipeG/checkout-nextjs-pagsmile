import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";

import { MAX_QUANTITY } from "@/lib/cart";
import type { CartItem } from "@/lib/payment/types";
import { formatBRL } from "@/lib/utils/format";

import { cardClass, sectionTitleClass } from "./input-class";

type Props = {
  items: CartItem[];
  totalCents: number;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
};

type QuantityInputProps = {
  id: string;
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
};

const stepClass =
  "grid size-9 place-items-center text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-40";

/**
 * Deixa o campo vazio enquanto a pessoa apaga para digitar outro número.
 * Só valores a partir de 1 vão para o carrinho; remover é pelo botão "Remover".
 */
function QuantityInput({ id, name, quantity, onChange, disabled }: QuantityInputProps) {
  // Texto ainda não aplicado; null = mostrar a quantidade do carrinho.
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <div className="flex items-center overflow-hidden rounded-lg border border-slate-300">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={disabled || quantity <= 1}
        aria-label={`Diminuir quantidade de ${name}`}
        className={stepClass}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <input
        id={id}
        type="number"
        min={1}
        max={MAX_QUANTITY}
        value={draft ?? quantity}
        disabled={disabled}
        onChange={(e) => {
          const value = Number(e.target.value); // "" vira 0
          if (value >= 1) {
            setDraft(null);
            onChange(value);
          } else {
            setDraft(e.target.value);
          }
        }}
        onBlur={() => setDraft(null)}
        className="h-9 w-11 [appearance:textfield] border-x border-slate-300 text-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={disabled || quantity >= MAX_QUANTITY}
        aria-label={`Aumentar quantidade de ${name}`}
        className={stepClass}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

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
