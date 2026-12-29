import type { PaymentResult } from "./types";

export type CheckoutState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "started"; simulated: boolean }
  | { status: "success"; result: PaymentResult }
  | { status: "cancelled" }
  | { status: "failed"; message: string };

export type CheckoutAction =
  | { type: "SUBMIT" }
  | { type: "STARTED"; simulated: boolean }
  | { type: "SUCCESS"; result: PaymentResult }
  | { type: "CANCEL" }
  | { type: "FAIL"; message: string }
  | { type: "RESET" };

export const initialCheckoutState: CheckoutState = { status: "idle" };

export function checkoutReducer(
  state: CheckoutState,
  action: CheckoutAction,
): CheckoutState {
  switch (action.type) {
    case "SUBMIT":
      return state.status === "idle" ||
        state.status === "failed" ||
        state.status === "cancelled"
        ? { status: "loading" }
        : state;
    case "STARTED":
      return state.status === "loading"
        ? { status: "started", simulated: action.simulated }
        : state;
    case "SUCCESS":
      return state.status === "started" || state.status === "loading"
        ? { status: "success", result: action.result }
        : state;
    case "CANCEL":
      return state.status === "loading" || state.status === "started"
        ? { status: "cancelled" }
        : state;
    case "FAIL":
      return state.status === "loading" || state.status === "started"
        ? { status: "failed", message: action.message }
        : state;
    case "RESET":
      return initialCheckoutState;
  }
}