import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MockGateway } from "@/lib/payment/mock-gateway";
import { Checkout } from "./checkout";

const fastFactory = (scenario: "success" | "failed") =>
  new MockGateway({ scenario, delayMs: 0 });
const slowFactory = (scenario: "success" | "failed") =>
  new MockGateway({ scenario, delayMs: 5000 });

async function addProductAndFill(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
  await user.type(screen.getByLabelText("Nome completo"), "Ana Souza");
  await user.type(screen.getByLabelText("E-mail"), "ana@example.com");
  await user.type(screen.getByLabelText("CPF"), "11144477735");
}

describe("Checkout", () => {
  it("desabilita o pagamento com carrinho vazio", () => {
    render(<Checkout gatewayFactory={fastFactory} />);
    expect(screen.getByRole("button", { name: "Pagar" })).toBeDisabled();
  });

  it("mostra erros de validação sem iniciar o pagamento", async () => {
    const user = userEvent.setup();
    render(<Checkout gatewayFactory={fastFactory} />);
    await user.click(screen.getByRole("button", { name: "Adicionar Camiseta básica" }));
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByText("CPF inválido")).toBeInTheDocument();
    expect(screen.queryByText(/pedido simulado/i)).not.toBeInTheDocument();
  });

  it("aplica a máscara no CPF enquanto digita", async () => {
    const user = userEvent.setup();
    render(<Checkout gatewayFactory={fastFactory} />);
    await user.type(screen.getByLabelText("CPF"), "11144477735");
    expect(screen.getByLabelText("CPF")).toHaveValue("111.444.777-35");
  });

  it("conclui o fluxo de sucesso em modo demonstração", async () => {
    const user = userEvent.setup();
    render(<Checkout gatewayFactory={fastFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByText("Pedido simulado concluído")).toBeInTheDocument();
    expect(screen.getByText(/nenhuma cobrança foi feita/i)).toBeInTheDocument();
  });

  it("mostra o estado de falha e permite tentar de novo", async () => {
    const user = userEvent.setup();
    render(<Checkout gatewayFactory={fastFactory} />);
    await user.selectOptions(screen.getByLabelText("Cenário da simulação"), "failed");
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/falha simulada/i);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("permite cancelar um pagamento em andamento", async () => {
    const user = userEvent.setup();
    render(<Checkout gatewayFactory={slowFactory} />);
    await addProductAndFill(user);
    await user.click(screen.getByRole("button", { name: "Pagar" }));

    await user.click(await screen.findByRole("button", { name: "Cancelar pagamento" }));
    expect(await screen.findByText(/pagamento cancelado/i)).toBeInTheDocument();
  });
});