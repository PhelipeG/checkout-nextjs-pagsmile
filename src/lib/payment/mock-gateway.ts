import type { CheckoutOrder, PaymentGateway, PaymentResult } from "./types";

export type MockScenario = "success" | "failed";
type MockOptions = { scenario?: MockScenario; delayMs?: number };

export class MockGateway implements PaymentGateway {
  readonly name = "Mock (demonstração)";
  readonly isMock = true;
  private readonly scenario: MockScenario;
  private readonly delayMs: number;

  constructor({ scenario = "success", delayMs = 1200 }: MockOptions = {}) {
    this.scenario = scenario;
    this.delayMs = delayMs;
  }

  pay(order: CheckoutOrder, signal?: AbortSignal): Promise<PaymentResult> {
    return new Promise((resolve) => {
      const cancelled: PaymentResult = { outcome: "cancelled", simulated: true };
      if (signal?.aborted) {
        resolve(cancelled);
        return;
      }
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve(
          this.scenario === "success"
            ? {
                outcome: "success",
                reference: `MOCK-${order.totalCents}-${Date.now()}`,
                message: "Simulação concluída. Nenhuma cobrança foi feita.",
                simulated: true,
              }
            : {
                outcome: "failed",
                message: "Falha simulada para demonstrar o estado de erro.",
                simulated: true,
              },
        );
      }, this.delayMs);
      const onAbort = () => {
        clearTimeout(timer);
        resolve(cancelled);
      };
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
}