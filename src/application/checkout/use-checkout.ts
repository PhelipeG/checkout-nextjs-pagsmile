"use client";

import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import type { CheckoutOrder } from "@/domain/order";
import type { PaymentGateway } from "@/domain/payment";

import { isBusy, useCheckoutStore } from "./checkout-store";

export function useCheckout(gateway: PaymentGateway) {
  const state = useCheckoutStore((s) => s.checkout);
  const reset = useCheckoutStore((s) => s.reset);
  const abortRef = useRef<AbortController | null>(null);
  // Um toast por pagamento, que vai de "carregando" até o resultado.
  const toastRef = useRef<string | number | undefined>(undefined);

  const busy = isBusy(state);

  const pay = useCallback(
    async (order: CheckoutOrder) => {
      // getState() lê o valor atual, sem depender do último render
      const { checkout, submit, markStarted, succeed, cancel, fail } = useCheckoutStore.getState();
      if (isBusy(checkout)) return; // segunda barreira contra clique duplo
      const controller = new AbortController();
      abortRef.current = controller;
      submit();
      const id = toast.loading("Preparando o pagamento…");
      toastRef.current = id;
      const showError = (message: string) => {
        fail(message);
        toast.error("Pagamento não concluído", { id, description: message });
      };

      try {
        const result = await gateway.pay(order, controller.signal, () => {
          markStarted(gateway.isMock);
          toast.loading("Aguardando confirmação…", { id });
        });
        if (controller.signal.aborted) return; // cancel() já atualizou o estado

        if (result.outcome === "success") {
          succeed(result);
          toast.success(result.simulated ? "Pedido simulado concluído" : "Pagamento aprovado", {
            id,
          });
        } else if (result.outcome === "cancelled") {
          cancel();
          toast.info("Pagamento cancelado", { id });
        } else {
          showError(result.message ?? "O pagamento não foi concluído.");
        }
      } catch {
        if (!controller.signal.aborted) {
          showError("Não foi possível iniciar o pagamento. Tente novamente.");
        }
      }
    },
    [gateway],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    useCheckoutStore.getState().cancel();
    toast.info("Pagamento cancelado", { id: toastRef.current });
  }, []);

  // Saiu da tela no meio do pagamento? Aborta e zera o status, que é global.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      // Sem isto o "carregando" ficaria na tela para sempre.
      if (isBusy(useCheckoutStore.getState().checkout)) toast.dismiss(toastRef.current);
      useCheckoutStore.getState().reset();
    },
    [],
  );

  return { state, busy, pay, cancel, reset };
}
