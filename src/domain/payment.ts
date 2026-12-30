import type { CheckoutOrder } from "./order";

export type PaymentOutcome = "success" | "cancelled" | "failed";

export type PaymentResult = {
  outcome: PaymentOutcome;
  reference?: string;
  message?: string;
  /** true quando NÃO houve cobrança real (modo demonstração). */
  simulated: boolean;
};

/** Resultado que a pessoa escolhe ver no modo demonstração. */
export type PaymentScenario = "success" | "failed";

/** Ids dos inputs do cartão na página. */
export type CardFieldIds = {
  name: string;
  number: string;
  expMonth: string;
  expYear: string;
  cvv: string;
};

/** Contrato que todo meio de pagamento cumpre. A tela só conhece isto. */
export interface PaymentGateway {
  readonly name: string;
  /** true = nenhuma cobrança real; a tela mostra "Modo demonstração". */
  readonly isMock: boolean;
  /** true = respeita o PaymentScenario; a tela mostra o seletor de cenário. */
  readonly supportsScenarios?: boolean;
  /** Presente quando o gateway lê o cartão direto da página, por estes ids. */
  readonly cardFieldIds?: CardFieldIds;
  pay(order: CheckoutOrder, signal?: AbortSignal, onStarted?: () => void): Promise<PaymentResult>;
}
