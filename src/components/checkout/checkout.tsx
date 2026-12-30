"use client";

import { toast } from "sonner";

import { useCartStore } from "@/application/cart/cart-store";
import { useCartActions } from "@/application/cart/use-cart-actions";
import type { CheckoutFormValues } from "@/application/checkout/checkout-schema";
import { useCheckout } from "@/application/checkout/use-checkout";
import { CartSummary } from "@/components/cart/cart-summary";
import type { AddressLookup } from "@/domain/address";
import { totalCents } from "@/domain/cart";
import { createOrder } from "@/domain/order";
import type { PaymentGateway } from "@/domain/payment";

import { CardFields } from "./card-fields";
import { CustomerForm } from "./customer-form";
import { DemoNotice } from "./demo-notice";
import { PaymentStatus } from "./payment-status";

type Props = { gateway: PaymentGateway; lookupAddress: AddressLookup };

/** Coluna do checkout: carrinho, dados da pessoa, pagamento e resultado. */
export function Checkout({ gateway, lookupAddress }: Props) {
  const cart = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const { remove, changeQuantity } = useCartActions();
  const { state, busy, pay, cancel, reset } = useCheckout(gateway);

  function handleSubmit({ name, email, cpf, ...address }: CheckoutFormValues) {
    void pay(createOrder(cart, { name, email, cpf }, address));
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

  return (
    <aside className="space-y-4">
      <CartSummary
        items={cart}
        totalCents={totalCents(cart)}
        onQuantityChange={changeQuantity}
        onRemove={remove}
        disabled={busy}
      />

      <CustomerForm
        onSubmit={handleSubmit}
        lookupAddress={lookupAddress}
        disabled={busy}
        canSubmit={cart.length > 0}
      >
        {gateway.cardFieldIds && <CardFields ids={gateway.cardFieldIds} disabled={busy} />}
      </CustomerForm>

      {gateway.isMock && <DemoNotice gateway={gateway} disabled={busy} />}

      <PaymentStatus
        state={state}
        onCancel={cancel}
        onDismiss={handleDismiss}
        onNewOrder={handleNewOrder}
      />
    </aside>
  );
}
