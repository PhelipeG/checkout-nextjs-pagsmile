import type { Product } from "@/data/products";
import { formatBRL } from "@/lib/utils/format";


type Props = { products: Product[]; onAdd: (product: Product) => void; disabled?: boolean };

export function ProductList({ products, onAdd, disabled }: Props) {
  return (
    <section aria-labelledby="products-title">
      <h2 id="products-title" className="mb-4 text-xl font-semibold">Produtos</h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {products.map((p) => (
          <li key={p.id} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h3 className="font-medium">{p.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{p.description}</p>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold">{formatBRL(p.priceCents)}</span>
              <button
                type="button"
                onClick={() => onAdd(p)}
                disabled={disabled}
                aria-label={`Adicionar ${p.name}`}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Adicionar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}