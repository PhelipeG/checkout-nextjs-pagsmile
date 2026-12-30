import { describe, expect, it, vi } from "vitest";

import type { CheckoutOrder } from "@/domain/order";

import { readPagsmileConfig } from "./pagsmile-config";
import { PagsmileGateway } from "./pagsmile-gateway";
import { CARD_FIELD_IDS, type PagsmileGlobal } from "./pagsmile-sdk";
import { MockPrepayIdProvider } from "./prepay";

const config = { appId: "app_123", publicKey: "pk_test_abc", env: "sandbox" } as const;

const order: CheckoutOrder = {
  items: [{ id: "1", name: "Camiseta", priceCents: 5990, quantity: 1 }],
  totalCents: 5990,
  customer: { name: "Ana Souza", email: "ana@example.com", cpf: "11144477735" },
  address: {
    cep: "12345678",
    street: "Rua A",
    number: "123",
    city: "Cidade",
    state: "SP",
    complement: "Casa Verde",
    neighborhood: "Bairro Legal",
  },
};

function fakeSdk(createOrder: () => Promise<{ status: string }>) {
  const setPublishableKey = vi.fn().mockResolvedValue({ createOrder: vi.fn(createOrder) });
  return { sdk: { setPublishableKey } as unknown as PagsmileGlobal, setPublishableKey };
}

describe("readPagsmileConfig", () => {
  it("devolve null sem app_id ou public_key (cai no mock)", () => {
    expect(readPagsmileConfig({})).toBeNull();
    expect(readPagsmileConfig({ appId: "a" })).toBeNull();
    expect(readPagsmileConfig({ appId: " ", publicKey: "k" })).toBeNull();
  });

  it("usa sandbox por padrão e só aceita prod quando pedido", () => {
    expect(readPagsmileConfig({ appId: "a", publicKey: "k" })?.env).toBe("sandbox");
    expect(readPagsmileConfig({ appId: "a", publicKey: "k", env: "qualquer" })?.env).toBe(
      "sandbox",
    );
    expect(readPagsmileConfig({ appId: "a", publicKey: "k", env: "prod" })?.env).toBe("prod");
  });
});

describe("PagsmileGateway", () => {
  it("inicializa o SDK com as chaves públicas, região BRA e os ids dos campos", async () => {
    const { sdk, setPublishableKey } = fakeSdk(async () => ({ status: "success" }));
    const onStarted = vi.fn();
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider(), async () => sdk);

    const result = await gw.pay(order, undefined, onStarted);

    expect(setPublishableKey).toHaveBeenCalledWith(
      expect.objectContaining({
        app_id: "app_123",
        public_key: "pk_test_abc",
        env: "sandbox",
        region_code: "BRA",
        prepay_id: expect.stringContaining("MOCK_PREPAY_"),
        fields: expect.objectContaining({ card_number: { id_selector: "card-number" } }),
      }),
    );
    expect(onStarted).toHaveBeenCalledOnce();
    expect(result.outcome).toBe("success");
  });

  it("continua marcado como demonstração enquanto o prepay_id for falso", () => {
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider());
    expect(gw.isMock).toBe(true);
    expect(gw.cardFieldIds).toEqual(CARD_FIELD_IDS);
  });

  it("devolve failed quando o SDK rejeita", async () => {
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider(), async () => {
      throw new Error("falha de rede");
    });
    expect((await gw.pay(order)).outcome).toBe("failed");
  });

  it("devolve failed quando o status não é success", async () => {
    const { sdk } = fakeSdk(async () => ({ status: "declined" }));
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider(), async () => sdk);
    const result = await gw.pay(order);
    expect(result.outcome).toBe("failed");
    expect(result.message).toContain("declined");
  });

  it("devolve cancelled se o usuário cancelar enquanto o SDK processa", async () => {
    const { sdk, setPublishableKey } = fakeSdk(() => new Promise(() => {})); // nunca responde
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider(), async () => sdk);
    const controller = new AbortController();

    const promise = gw.pay(order, controller.signal);
    await vi.waitFor(() => expect(setPublishableKey).toHaveBeenCalled());
    await Promise.resolve();
    controller.abort();

    expect((await promise).outcome).toBe("cancelled");
  });

  it("não chama o SDK se já começar cancelado", async () => {
    const loadSdk = vi.fn();
    const controller = new AbortController();
    controller.abort();
    const gw = new PagsmileGateway(config, new MockPrepayIdProvider(), loadSdk);
    expect((await gw.pay(order, controller.signal)).outcome).toBe("cancelled");
    expect(loadSdk).not.toHaveBeenCalled();
  });
});
