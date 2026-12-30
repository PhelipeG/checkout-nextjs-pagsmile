export type CartItem = {
  id: string;
  name: string;
  /** Preço em centavos (inteiro) para evitar erro de ponto flutuante. */
  priceCents: number;
  quantity: number;
};

export type Customer = { name: string; email: string; cpf: string };

export type Address = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

export type CheckoutOrder = {
  items: CartItem[];
  totalCents: number;
  customer: Customer;
  address: Address;
};

export type PaymentOutcome = "success" | "cancelled" | "failed";

export type PaymentResult = {
  outcome: PaymentOutcome;
  reference?: string;
  message?: string;
  /** true quando NÃO houve cobrança real (modo demonstração). */
  simulated: boolean;
};

export interface PaymentGateway {
  readonly name: string;
  readonly isMock: boolean; // a UI mostra o selo "Modo demonstração bom para testes e usabilidade" quando true
  readonly requiresCardFields?: boolean; // true quando o gateway exige que o usuário digite os dados do cartão (ex.: Cielo, Pagar.me)
  pay(order: CheckoutOrder, signal?: AbortSignal, onStarted?: () => void): Promise<PaymentResult>;
}
