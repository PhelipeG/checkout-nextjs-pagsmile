import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCartStore } from "@/application/cart/cart-store";
import { useCheckoutStore } from "@/application/checkout/checkout-store";
import { MockGateway } from "@/infrastructure/payment/mock-gateway";
import { PagsmileGateway } from "@/infrastructure/payment/pagsmile/pagsmile-gateway";
import type { PagsmileGlobal } from "@/infrastructure/payment/pagsmile/pagsmile-sdk";
import { MockPrepayIdProvider } from "@/infrastructure/payment/pagsmile/prepay";

import { Storefront } from "./storefront";

const fastFactory = (scenario: "success" | "failed") => new MockGateway({ scenario, delayMs: 0 });
const slowFactory = (scenario: "success" | "failed") =>
  new MockGateway({ scenario, delayMs: 5000 });

async function addProductAndFill(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
  await user.type(screen.getByLabelText("Nome completo"), "Ana Souza");
  await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
  await user.type(screen.getByLabelText("CPF"), "11144477735");
  await user.type(screen.getByLabelText("CEP"), "01001000");
  await screen.findByDisplayValue("Praça da Sé");
  await user.type(screen.getByLabelText("Número"), "100");
}

// Sem rede nos testes: só o CEP 01001-000 existe.
const viaCep = async (url: string) =>
  new Response(
    JSON.stringify(
      url.includes("01001000")
        ? { logradouro: "Praça da Sé", bairro: "Sé", localidade: "São Paulo", uf: "SP" }
        : { erro: "true" },
    ),
  );

// Os stores são globais: cada teste começa do zero.
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(viaCep));
  useCartStore.setState(useCartStore.getInitialState(), true);
  useCheckoutStore.setState(useCheckoutStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Storefront", () => {
  it("com o gateway Pagsmile mostra os campos do cartão e conclui com SDK simulado", async () => {
    const user = userEvent.setup();
    const sdk = {
      setPublishableKey: async () => ({ createOrder: async () => ({ status: "success" }) }),
    } as unknown as PagsmileGlobal;
    const factory = () =>
      new PagsmileGateway(
        { appId: "app", publicKey: "pk", env: "sandbox" },
        new MockPrepayIdProvider(),
        async () => sdk,
      );

    render(<Storefront gatewayFactory={factory} />);
    expect(screen.getByLabelText("Número do cartão")).toBeInTheDocument();
    expect(screen.queryByLabelText("Cenário da simulação")).not.toBeInTheDocument();

    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));
    expect(await screen.findByText("Pedido simulado concluído")).toBeInTheDocument();
  });

  it("avisa cada operação do carrinho", async () => {
    const success = vi.spyOn(toast, "success");
    const info = vi.spyOn(toast, "info");
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
    expect(success).toHaveBeenLastCalledWith(
      "Camiseta básica adicionado ao carrinho",
      expect.objectContaining({ description: "Quantidade: 1" }),
    );
    await user.click(screen.getByRole("button", { name: "Remover Camiseta básica" }));
    expect(info).toHaveBeenLastCalledWith(
      "Camiseta básica removido do carrinho",
      expect.anything(),
    );
  });

  it("não remove o item quando a quantidade é apagada para digitar outra", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
    const field = screen.getByLabelText("Quantidade de Camiseta básica");

    await user.clear(field);
    expect(field).toHaveValue(null);
    expect(useCartStore.getState().items[0].quantity).toBe(1);

    await user.type(field, "3");
    expect(field).toHaveValue(3);
    expect(useCartStore.getState().items[0].quantity).toBe(3);

    await user.clear(field);
    await user.tab(); // saiu do campo vazio: volta o valor anterior
    expect(field).toHaveValue(3);
  });

  it("avisa o limite em vez de dizer que adicionou", async () => {
    const warning = vi.spyOn(toast, "warning");
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    const add = screen.getByRole("button", { name: "Adicionar Camiseta básica" });
    for (let i = 0; i < 11; i++) await user.click(add);
    expect(warning).toHaveBeenCalledExactlyOnceWith(
      "Limite de 10 unidades de Camiseta básica",
      expect.anything(),
    );
  });

  it("avisa o andamento e o resultado do pagamento no mesmo toast", async () => {
    const loading = vi.spyOn(toast, "loading");
    const success = vi.spyOn(toast, "success");
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));
    await screen.findByText("Pedido simulado concluído");

    const paymentCall = loading.mock.calls.findIndex(([m]) => m === "Preparando o pagamento…");
    expect(success).toHaveBeenLastCalledWith("Pedido simulado concluído", {
      id: loading.mock.results[paymentCall].value,
    });
  });

  it("avisa quando há campos inválidos", async () => {
    const error = vi.spyOn(toast, "error");
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
    await user.click(screen.getByRole("button", { name: "Pagar" }));
    await screen.findByText("CPF inválido");
    expect(error).toHaveBeenCalledWith("Revise os campos destacados", expect.anything());
  });

  it("preenche o endereço pelo CEP e o envia no pedido", async () => {
    const user = userEvent.setup();
    const gateway = new MockGateway({ delayMs: 0 });
    const pay = vi.spyOn(gateway, "pay");
    render(<Storefront gatewayFactory={() => gateway} />);
    await addProductAndFill(user);

    expect(screen.getByLabelText("CEP")).toHaveValue("01001-000");
    expect(screen.getByLabelText("Cidade")).toHaveValue("São Paulo");
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByText("Pedido simulado concluído")).toBeInTheDocument();
    expect(pay.mock.calls[0][0].address).toEqual({
      cep: "01001000",
      street: "Praça da Sé",
      number: "100",
      complement: "",
      neighborhood: "Sé",
      city: "São Paulo",
      state: "SP",
    });
  });

  it("limpa o endereço anterior quando o novo CEP não existe", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await addProductAndFill(user);
    await user.clear(screen.getByLabelText("CEP"));
    await user.type(screen.getByLabelText("CEP"), "99999999");

    expect(await screen.findByText(/CEP não encontrado/)).toBeInTheDocument();
    expect(screen.getByLabelText("Rua")).toHaveValue("");
    expect(screen.getByLabelText("Cidade")).toHaveValue("");
  });

  it("permite preencher à mão se a consulta do CEP falhar", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.type(screen.getByLabelText("CEP"), "01001000");

    expect(await screen.findByText(/não foi possível consultar o CEP/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Rua"), "Rua A");
    expect(screen.getByLabelText("Rua")).toHaveValue("Rua A");
  });

  it("não fica preso em carregamento se sair da tela durante o pagamento", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Storefront gatewayFactory={slowFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));
    expect(useCheckoutStore.getState().checkout.status).toBe("loading");

    unmount();
    expect(useCheckoutStore.getState().checkout.status).toBe("idle");
  });

  it("desabilita o pagamento com carrinho vazio", () => {
    render(<Storefront gatewayFactory={fastFactory} />);
    expect(screen.getByRole("button", { name: "Pagar" })).toBeDisabled();
  });

  it("mostra erros de validação sem iniciar o pagamento", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByText("CPF inválido")).toBeInTheDocument();
    expect(screen.queryByText(/pedido simulado/i)).not.toBeInTheDocument();
  });

  it("aplica a máscara no CPF enquanto digita", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.type(screen.getByLabelText("CPF"), "11144477735");
    expect(screen.getByLabelText("CPF")).toHaveValue("111.444.777-35");
  });

  it("conclui o fluxo de sucesso em modo demonstração", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByText("Pedido simulado concluído")).toBeInTheDocument();
    expect(screen.getByText(/nenhuma cobrança foi feita/i)).toBeInTheDocument();
  });

  it("mostra o estado de falha e permite tentar de novo", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={fastFactory} />);
    await user.selectOptions(screen.getByLabelText("Cenário da simulação"), "failed");
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/falha simulada/i);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite cancelar um pagamento em andamento", async () => {
    const user = userEvent.setup();
    render(<Storefront gatewayFactory={slowFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    await user.click(await screen.findByRole("button", { name: "Cancelar pagamento" }));
    expect(await screen.findByText(/pagamento cancelado/i)).toBeInTheDocument();
  });
});
