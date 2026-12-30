import { Package, Plus } from "lucide-react";
import Image from "next/image";

import { sectionTitleClass } from "@/components/ui/styles";
import { formatBRL } from "@/domain/money";
import type { Product } from "@/domain/product";

type Props = { products: Product[]; onAdd: (product: Product) => void; disabled?: boolean };

// A primeira linha da grade aparece sem rolar (até 3 colunas): não usar lazy loading nela.
const EAGER_IMAGES = 3;

export function ProductList({ products, onAdd, disabled }: Props) {
  return (
    <section aria-labelledby="products-title">
      <h2 id="products-title" className={`${sectionTitleClass} mb-4 sm:text-xl`}>
        <Package aria-hidden="true" className="size-5 text-indigo-600" />
        Produtos
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((p, index) => (
          <li
            key={p.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-lg motion-safe:hover:-translate-y-0.5"
          >
            <div className="overflow-hidden bg-slate-100">
              <Image
                src={p.image}
                alt={p.name}
                width={600}
                height={450}
                loading={index < EAGER_IMAGES ? "eager" : "lazy"}
                className="aspect-4/3 w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{p.description}</p>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-lg font-bold">{formatBRL(p.priceCents)}</span>
                <button
                  type="button"
                  onClick={() => onAdd(p)}
                  disabled={disabled}
                  aria-label={`Adicionar ${p.name}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus aria-hidden="true" className="size-4" />
                  Adicionar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
