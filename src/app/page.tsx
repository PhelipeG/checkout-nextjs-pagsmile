import { ShieldCheck, Store } from "lucide-react";

import { CartButton } from "@/components/cart-button";
import { Checkout } from "@/components/checkout";
import { DemoBadge } from "@/components/demo-badge";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white">
            <Store aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">Minha Loja</h1>
            <p className="hidden items-center gap-1 text-xs text-slate-600 min-[400px]:flex sm:text-sm">
              <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-emerald-600" />
              <span className="truncate">Pagamento em ambiente de testes</span>
            </p>
          </div>
          <DemoBadge />
          <CartButton />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Checkout />
      </main>
    </>
  );
}
