import { describe, expect, it } from "vitest";
import { checkoutReducer, initialCheckoutState } from "./checkout-state";

const result = { outcome: "success", simulated: true } as const;

describe("checkoutReducer", () => {
  it("segue o fluxo feliz: idle → loading → started → success", () => {
    let s = checkoutReducer(initialCheckoutState, { type: "SUBMIT" });
    expect(s.status).toBe("loading");
    s = checkoutReducer(s, { type: "STARTED", simulated: true });
    expect(s.status).toBe("started");
    s = checkoutReducer(s, { type: "SUCCESS", result });
    expect(s.status).toBe("success");
  });

  it("ignora SUBMIT duplo (evita pagar duas vezes)", () => {
    const loading = checkoutReducer(initialCheckoutState, { type: "SUBMIT" });
    expect(checkoutReducer(loading, { type: "SUBMIT" })).toBe(loading);
  });

  it("permite tentar de novo depois de falha ou cancelamento", () => {
    const failed = { status: "failed", message: "x" } as const;
    const cancelled = { status: "cancelled" } as const;
    expect(checkoutReducer(failed, { type: "SUBMIT" }).status).toBe("loading");
    expect(checkoutReducer(cancelled, { type: "SUBMIT" }).status).toBe("loading");
  });

  it("não cancela nem falha quando está parado", () => {
    expect(checkoutReducer(initialCheckoutState, { type: "CANCEL" })).toBe(
      initialCheckoutState,
    );
    expect(
      checkoutReducer(initialCheckoutState, { type: "FAIL", message: "x" }),
    ).toBe(initialCheckoutState);
  });

  it("RESET volta ao início", () => {
    const failed = { status: "failed", message: "x" } as const;
    expect(checkoutReducer(failed, { type: "RESET" })).toEqual(initialCheckoutState);
  });
});