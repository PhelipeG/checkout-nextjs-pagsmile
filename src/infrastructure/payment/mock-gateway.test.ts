import { describe, expect, it } from "vitest";

import type { CheckoutOrder } from "@/domain/order";

import { MockGateway } from "./mock-gateway";

const order: CheckoutOrder = {
  items: [{ id: "1", name: "Camiseta", priceCents: 5990, quantity: 1 }],
  totalCents: 5990,
  customer: { name: "Ana", email: "ana@example.com", cpf: "11144477735" },
  address: {
    cep: "01001000",
    street: "Praça da Sé",
    number: "1",
    complement: "",
    neighborhood: "Sé",
    city: "São Paulo",
    state: "SP",
  },
};

describe("MockGateway", () => {
  it("sempre se declara mock e marca o resultado como simulado", async () => {
    const gw = new MockGateway({ delayMs: 0 });
    expect(gw.isMock).toBe(true);
    const r = await gw.pay(order);
    expect(r.outcome).toBe("success");
    expect(r.simulated).toBe(true);
  });

  it("simula falha quando o cenário é failed", async () => {
    const r = await new MockGateway({ scenario: "failed", delayMs: 0 }).pay(order);
    expect(r.outcome).toBe("failed");
    expect(r.simulated).toBe(true);
  });

  it("resolve como cancelled quando o signal é abortado no meio", async () => {
    const controller = new AbortController();
    const promise = new MockGateway({ delayMs: 5000 }).pay(order, controller.signal);
    controller.abort();
    expect((await promise).outcome).toBe("cancelled");
  });

  it("resolve como cancelled se já começar abortado", async () => {
    const controller = new AbortController();
    controller.abort();
    const r = await new MockGateway({ delayMs: 5000 }).pay(order, controller.signal);
    expect(r.outcome).toBe("cancelled");
  });
});
