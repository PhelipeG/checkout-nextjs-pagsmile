"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import { checkoutReducer, initialCheckoutState } from "@/lib/payment/checkout-state";
import type { CheckoutOrder, PaymentGateway } from "@/lib/payment/types";

export function useCheckout(gateway: PaymentGateway) {
  const [state, dispatch] = useReducer(checkoutReducer, initialCheckoutState);
  const abortRef = useRef<AbortController | null>(null);

  const busy = state.status === "loading" || state.status === "started";

  const pay = useCallback(
    async (order: CheckoutOrder) => {
      if (busy) return; // segunda barreira contra clique duplo
      const controller = new AbortController();
      abortRef.current = controller;
      dispatch({ type: "SUBMIT" });

      try {
        const result = await gateway.pay(order, controller.signal, () =>
          dispatch({ type: "STARTED", simulated: gateway.isMock }),
        );
        if (controller.signal.aborted) return; // cancel() já atualizou o estado

        if (result.outcome === "success") {
          dispatch({ type: "SUCCESS", result });
        } else if (result.outcome === "cancelled") {
          dispatch({ type: "CANCEL" });
        } else {
          dispatch({ type: "FAIL", message: result.message ?? "O pagamento não foi concluído." });
        }
      } catch {
        if (!controller.signal.aborted) {
          dispatch({ type: "FAIL", message: "Não foi possível iniciar o pagamento. Tente novamente." });
        }
      }
    },
    [busy, gateway],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "CANCEL" });
  }, []);

  const reset = useCallback(() => dispatch({ type: "RESET" }), []);

  // Saiu da tela no meio do pagamento? Aborta.
  useEffect(() => () => abortRef.current?.abort(), []);

  return { state, busy, pay, cancel, reset };
}