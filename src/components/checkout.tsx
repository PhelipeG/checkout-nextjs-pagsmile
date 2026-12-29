"use client";

import { useMemo, useState } from "react";
import { products } from "@/data/products";
import { useCheckout } from "@/hooks/use-checkout";
import { addItem, removeItem, setQuantity, totalCents } from "@/lib/cart";
import { createGateway } from "@/lib/payment/create-gateway";
import type { MockScenario } from "@/lib/payment/mock-gateway";
import type { CartItem, PaymentGateway } from "@/lib/payment/types";
import { CartSummary } from "./cart-summary";
import { CustomerForm } from "./customer-form";
import { PaymentStatus } from "./payment-status";
import { ProductList } from "./product-list";
import { CustomerFormValues } from "@/lib/payment/schema/checkout-schema";
import { onlyDigits } from "@/lib/utils/cpf";

type Props = {
  /** Injetável para testes; em produção usa createGateway. */
  gatewayFactory?: (scenario: MockScenario) => PaymentGateway;
};

export function Checkout({ gatewayFactory = createGateway }: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [scenario, setScenario] = useState<MockScenario>("success");

  const gateway = useMemo(() => gatewayFactory(scenario), [gatewayFactory, scenario]);
  const { state, busy, pay, cancel, reset } = useCheckout(gateway);

  const total = totalCents(cart);

  function handleSubmit(values: CustomerFormValues) {
    void pay({
      items: cart,
      totalCents: total,
      customer: { ...values, cpf: onlyDigits(values.cpf) },
    });
  }

  function handleNewOrder() {
    setCart([]);
    reset();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
      <ProductList products={products} onAdd={(p) => setCart((c) => addItem(c, p))} disabled={busy} />

      <aside className="space-y-8">
        <CartSummary
          items={cart}
          totalCents={total}
          onQuantityChange={(id, q) => setCart((c) => setQuantity(c, id, q))}
          onRemove={(id) => setCart((c) => removeItem(c, id))}
          disabled={busy}
        />

        <CustomerForm onSubmit={handleSubmit} disabled={busy} canSubmit={cart.length > 0} />

        {gateway.isMock && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
            <p className="font-semibold">Modo demonstração</p>
            <p className="mt-1">
              Sem credenciais da Pagsmile, este pagamento é simulado. Nenhuma cobrança real é feita.
            </p>
            <label htmlFor="scenario" className="mt-2 block font-medium">Cenário da simulação</label>
            <select
              id="scenario"
              value={scenario}
              disabled={busy}
              onChange={(e) => setScenario(e.target.value as MockScenario)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 disabled:opacity-50"
            >
              <option value="success">Pagamento aprovado</option>
              <option value="failed">Pagamento com falha</option>
            </select>
          </div>
        )}

        <PaymentStatus state={state} onCancel={cancel} onDismiss={reset} onNewOrder={handleNewOrder} />
      </aside>
    </div>
  );
}