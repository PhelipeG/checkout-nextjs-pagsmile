"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";

import { MAX_QUANTITY } from "@/domain/cart";

type Props = {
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
export function QuantityInput({ id, name, quantity, onChange, disabled }: Props) {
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
