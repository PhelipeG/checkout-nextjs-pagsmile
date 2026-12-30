import type { CheckoutOrder } from "@/domain/order";
import type { PaymentGateway, PaymentResult } from "@/domain/payment";

import type { PagsmileConfig } from "./pagsmile-config";
import { CARD_FIELD_IDS, loadPagsmileSdk, type PagsmileGlobal } from "./pagsmile-sdk";
import type { PrepayIdProvider } from "./prepay";

const ABORTED = Symbol("aborted");

/** O SDK não aceita AbortSignal; aqui a gente só para de esperar por ele. */
function raceAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T | typeof ABORTED> {
  if (!signal) return promise;
  return new Promise((resolve, reject) => {
    const onAbort = () => resolve(ABORTED);
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

export class PagsmileGateway implements PaymentGateway {
  readonly name: string;
  readonly isMock: boolean;
  readonly cardFieldIds = CARD_FIELD_IDS;

  private readonly config: PagsmileConfig;
  private readonly prepay: PrepayIdProvider;
  private readonly loadSdk: () => Promise<PagsmileGlobal>;

  constructor(
    config: PagsmileConfig,
    prepay: PrepayIdProvider,
    loadSdk: () => Promise<PagsmileGlobal> = loadPagsmileSdk,
  ) {
    this.config = config;
    this.prepay = prepay;
    this.loadSdk = loadSdk;
    // Com prepay_id falso, nenhuma ordem real existe: a UI continua em "demonstração".
    this.isMock = prepay.isMock;
    this.name = `Pagsmile (${config.env})`;
  }

  async pay(
    order: CheckoutOrder,
    signal?: AbortSignal,
    onStarted?: () => void,
  ): Promise<PaymentResult> {
    const simulated = this.isMock;
    const cancelled: PaymentResult = { outcome: "cancelled", simulated };
    if (signal?.aborted) return cancelled;

    try {
      const prepayId = await this.prepay.getPrepayId(order, signal);
      if (signal?.aborted) return cancelled;

      const sdk = await this.loadSdk();
      const client = await sdk.setPublishableKey({
        app_id: this.config.appId,
        public_key: this.config.publicKey,
        env: this.config.env,
        region_code: "BRA",
        prepay_id: prepayId,
        fields: {
          card_name: { id_selector: CARD_FIELD_IDS.name },
          card_number: { id_selector: CARD_FIELD_IDS.number },
          expiration_month: { id_selector: CARD_FIELD_IDS.expMonth },
          expiration_year: { id_selector: CARD_FIELD_IDS.expYear },
          cvv: { id_selector: CARD_FIELD_IDS.cvv },
        },
      });
      if (signal?.aborted) return cancelled;

      onStarted?.();
      const result = await raceAbort(
        client.createOrder({ email: order.customer.email, payer_id: order.customer.cpf }),
        signal,
      );
      if (result === ABORTED) return cancelled;

      if (result.status === "success") {
        return {
          outcome: "success",
          reference: prepayId,
          message:
            "Pagamento enviado à Pagsmile. A confirmação final depende da consulta /trade/query, feita no servidor e fora do escopo deste front-end.",
          simulated,
        };
      }
      return {
        outcome: "failed",
        message: `A Pagsmile respondeu com o status "${result.status}".`,
        simulated,
      };
    } catch {
      if (signal?.aborted) return cancelled;
      return {
        outcome: "failed",
        message: "Não foi possível concluir o pagamento com a Pagsmile. Tente novamente.",
        simulated,
      };
    }
  }
}
