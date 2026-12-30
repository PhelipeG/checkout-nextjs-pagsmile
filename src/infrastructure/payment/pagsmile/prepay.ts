import type { CheckoutOrder } from "@/domain/order";

/**
 * O prepay_id só pode ser criado no SERVIDOR (POST /trade/create, com a chave
 * secreta). Este front-end não tem servidor, então esse passo fica atrás desta
 * interface: quando tiver um servidor implementa o provider real.
 */
export interface PrepayIdProvider {
  /** true = o prepay_id é falso (nenhuma ordem foi criada na Pagsmile). */
  readonly isMock: boolean;
  getPrepayId(order: CheckoutOrder, signal?: AbortSignal): Promise<string>;
}

/** Substitui o passo de servidor. O sandbox da Pagsmile não reconhece este id. */
export class MockPrepayIdProvider implements PrepayIdProvider {
  readonly isMock = true; // true = o prepay_id é falso (nenhuma ordem foi criada na Pagsmile).

  async getPrepayId(order: CheckoutOrder): Promise<string> {
    return `MOCK_PREPAY_${order.totalCents}_${Date.now()}`;
  }
}
