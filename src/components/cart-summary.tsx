import { MAX_QUANTITY } from "@/lib/cart";
import type { CartItem } from "@/lib/payment/types";
import { formatBRL } from "@/lib/utils/format";

type Props = {
  items: CartItem[];
  totalCents: number;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
};

export function CartSummary({ items, totalCents, onQuantityChange, onRemove, disabled }: Props) {
  return (
    <section aria-labelledby="cart-title">
      <h2 id="cart-title" className="mb-3 text-xl font-semibold">Carrinho</h2>

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 p-4 text-sm text-slate-600">
          Seu carrinho está vazio. Adicione um produto para continuar.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.name}</p>
                <p className="text-sm text-slate-600">{formatBRL(item.priceCents)} cada</p>
              </div>
              <label className="sr-only" htmlFor={`qty-${item.id}`}>
                Quantidade de {item.name}
              </label>
              <input
                id={`qty-${item.id}`}
                type="number"
                min={1}
                max={MAX_QUANTITY}
                value={item.quantity}
                disabled={disabled}
                onChange={(e) => onQuantityChange(item.id, Number(e.target.value))}
                className="w-16 rounded-md border border-slate-300 px-2 py-1 text-center disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                disabled={disabled}
                aria-label={`Remover ${item.name}`}
                className="text-sm text-red-700 underline disabled:opacity-50"
              >
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 flex justify-between text-lg font-semibold">
        <span>Total</span>
        <span>{formatBRL(totalCents)}</span>
      </p>
    </section>
  );
}