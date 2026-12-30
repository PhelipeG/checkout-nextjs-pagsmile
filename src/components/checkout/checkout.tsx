"use client";

import { FlaskConical } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";

import { products } from "@/data/products";
import { useCartActions } from "@/hooks/use-cart-actions";
import { useCheckout } from "@/hooks/use-checkout";
import { totalCents } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-state";
import { useCheckoutStore } from "@/lib/payment/checkout-state";
import { createGateway } from "@/lib/payment/create-gateway";
import { MockGateway, type MockScenario } from "@/lib/payment/mock-gateway";
import { CheckoutFormValues } from "@/lib/payment/schema/checkout-schema";
import type { PaymentGateway } from "@/lib/payment/types";
import { onlyDigits } from "@/lib/utils/cpf";

import { CardFields } from "./card-fields";
import { CartSummary } from "./cart-summary";
import { CustomerForm } from "./customer-form";
import { PaymentStatus } from "./payment-status";
import { ProductList } from "./product-list";

type Props = {
  /** Injetável para testes; em produção usa createGateway. */
  gatewayFactory?: (scenario: MockScenario) => PaymentGateway;
};

export function Checkout({ gatewayFactory = createGateway }: Props) {
  const cart = useCartStore((s) => s.items);
  const { add, remove, changeQuantity } = useCartActions();
  const clearCart = useCartStore((s) => s.clear);
  const scenario = useCheckoutStore((s) => s.scenario);
  const setScenario = useCheckoutStore((s) => s.setScenario);

  const gateway = useMemo(() => gatewayFactory(scenario), [gatewayFactory, scenario]);
  const { state, busy, pay, cancel, reset } = useCheckout(gateway);

  const total = totalCents(cart);

  function handleSubmit({ name, email, cpf, ...address }: CheckoutFormValues) {
    void pay({
      items: cart,
      totalCents: total,
      customer: { name, email, cpf: onlyDigits(cpf) },
      address: { ...address, cep: onlyDigits(address.cep) },
    });
  }

  function handleNewOrder() {
    clearCart();
    reset();
    toast.info("Novo pedido iniciado", { description: "O carrinho foi esvaziado." });
  }

  function handleDismiss() {
    reset();
    toast.info("Você já pode tentar de novo");
  }

  function handleScenarioChange(value: MockScenario) {
    setScenario(value);
    const label = value === "success" ? "pagamento aprovado" : "pagamento com falha";
    toast.info(`Simulação: ${label}`, { id: "scenario" });
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <ProductList products={products} onAdd={add} disabled={busy} />

      <aside className="space-y-4">
        <CartSummary
          items={cart}
          totalCents={total}
          onQuantityChange={changeQuantity}
          onRemove={remove}
          disabled={busy}
        />

        <CustomerForm onSubmit={handleSubmit} disabled={busy} canSubmit={cart.length > 0}>
          {gateway.requiresCardFields && <CardFields disabled={busy} />}
        </CustomerForm>

        {gateway.isMock && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <FlaskConical aria-hidden="true" className="size-4 text-amber-700" />
              Modo demonstração
            </p>
            {gateway instanceof MockGateway ? (
              <>
                <p className="mt-1">
                  Sem credenciais da Pagsmile, este pagamento é simulado. Nenhuma cobrança real é
                  feita.
                </p>
                <label htmlFor="scenario" className="mt-2 block font-medium">
                  Cenário da simulação
                </label>
                <select
                  id="scenario"
                  value={scenario}
                  disabled={busy}
                  onChange={(e) => handleScenarioChange(e.target.value as MockScenario)}
                  className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-2 disabled:opacity-50"
                >
                  <option value="success">Pagamento aprovado</option>
                  <option value="failed">Pagamento com falha</option>
                </select>
              </>
            ) : (
              <p className="mt-1">
                SDK da {gateway.name} com prepay_id simulado: a criação da ordem exige servidor, que
                este front-end não tem. Nenhuma cobrança real é feita.
              </p>
            )}
          </div>
        )}

        <PaymentStatus
          state={state}
          onCancel={cancel}
          onDismiss={handleDismiss}
          onNewOrder={handleNewOrder}
        />
      </aside>
    </div>
  );
}
