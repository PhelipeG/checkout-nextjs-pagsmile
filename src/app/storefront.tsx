"use client";

import { useMemo } from "react";

import { useCartActions } from "@/application/cart/use-cart-actions";
import { isBusy, useCheckoutStore } from "@/application/checkout/checkout-store";
import { ProductList } from "@/components/catalog/product-list";
import { Checkout } from "@/components/checkout/checkout";
import { StoreHeader } from "@/components/layout/store-header";
import type { PaymentGateway, PaymentScenario } from "@/domain/payment";
import { fetchAddressByCep } from "@/infrastructure/address/via-cep";
import { products } from "@/infrastructure/catalog/products";
import { createGateway } from "@/infrastructure/payment/create-gateway";

type Props = {
  /** Injetável para testes; em produção usa createGateway. */
  gatewayFactory?: (scenario: PaymentScenario) => PaymentGateway;
};

/**
 * Monta a loja e liga as camadas: é o único lugar que escolhe a infraestrutura
 * (catálogo, ViaCEP e gateway). Os componentes só recebem os contratos do domínio.
 */
export function Storefront({ gatewayFactory = createGateway }: Props) {
  const scenario = useCheckoutStore((s) => s.scenario);
  const busy = useCheckoutStore((s) => isBusy(s.checkout));
  const { add } = useCartActions();
  const gateway = useMemo(() => gatewayFactory(scenario), [gatewayFactory, scenario]);

  return (
    <>
      <StoreHeader demo={gateway.isMock} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <ProductList products={products} onAdd={add} disabled={busy} />
          <Checkout gateway={gateway} lookupAddress={fetchAddressByCep} />
        </div>
      </main>
    </>
  );
}
