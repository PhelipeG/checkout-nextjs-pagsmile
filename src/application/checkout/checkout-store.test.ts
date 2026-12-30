import { beforeEach, describe, expect, it } from "vitest";

import { useCheckoutStore } from "./checkout-store";

const result = { outcome: "success", simulated: true } as const;

const store = () => useCheckoutStore.getState();

beforeEach(() => {
  useCheckoutStore.setState(useCheckoutStore.getInitialState(), true);
});

describe("useCheckoutStore", () => {
  it("segue o fluxo feliz: idle → loading → started → success", () => {
    store().submit();
    expect(store().checkout.status).toBe("loading");
    store().markStarted(true);
    expect(store().checkout.status).toBe("started");
    store().succeed(result);
    expect(store().checkout.status).toBe("success");
  });

  it("ignora submit duplo (evita pagar duas vezes)", () => {
    store().submit();
    const loading = store().checkout;
    store().submit();
    expect(store().checkout).toBe(loading);
  });

  it("permite tentar de novo depois de falha ou cancelamento", () => {
    store().submit();
    store().fail("x");
    store().submit();
    expect(store().checkout.status).toBe("loading");

    store().cancel();
    store().submit();
    expect(store().checkout.status).toBe("loading");
  });

  it("não cancela nem falha quando está parado", () => {
    const idle = store().checkout;
    store().cancel();
    store().fail("x");
    expect(store().checkout).toBe(idle);
  });

  it("reset volta ao início sem perder o cenário escolhido", () => {
    store().setScenario("failed");
    store().submit();
    store().fail("x");
    store().reset();
    expect(store().checkout).toEqual({ status: "idle" });
    expect(store().scenario).toBe("failed");
  });
});
