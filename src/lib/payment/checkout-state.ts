import { create } from "zustand";

import type { MockScenario } from "./mock-gateway";
import type { PaymentResult } from "./types";

export type CheckoutState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "started"; simulated: boolean }
  | { status: "success"; result: PaymentResult }
  | { status: "cancelled" }
  | { status: "failed"; message: string };

type CheckoutStore = {
  checkout: CheckoutState;
  /** Cenário da simulação; fica fora de `checkout` para sobreviver ao reset. */
  scenario: MockScenario;
  setScenario: (scenario: MockScenario) => void;
  submit: () => void;
  markStarted: (simulated: boolean) => void;
  succeed: (result: PaymentResult) => void;
  cancel: () => void;
  fail: (message: string) => void;
  reset: () => void;
};

/** Há um pagamento em andamento? */
export function isBusy({ status }: CheckoutState): boolean {
  return status === "loading" || status === "started";
}

export const useCheckoutStore = create<CheckoutStore>()((set) => {
  /** Só muda de estado a partir dos status permitidos; fora deles, ignora. */
  const transition = (from: CheckoutState["status"][], to: CheckoutState) =>
    set((s) => (from.includes(s.checkout.status) ? { checkout: to } : s));

  return {
    checkout: { status: "idle" },
    scenario: "success",
    setScenario: (scenario) => set({ scenario }),
    submit: () => transition(["idle", "failed", "cancelled"], { status: "loading" }),
    markStarted: (simulated) => transition(["loading"], { status: "started", simulated }),
    succeed: (result) => transition(["loading", "started"], { status: "success", result }),
    cancel: () => transition(["loading", "started"], { status: "cancelled" }),
    fail: (message) => transition(["loading", "started"], { status: "failed", message }),
    reset: () => set({ checkout: { status: "idle" } }),
  };
});
