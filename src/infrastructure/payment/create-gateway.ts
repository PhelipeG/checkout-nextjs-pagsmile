import type { PaymentGateway, PaymentScenario } from "@/domain/payment";

import { MockGateway } from "./mock-gateway";
import { readPagsmileConfig } from "./pagsmile/pagsmile-config";
import { PagsmileGateway } from "./pagsmile/pagsmile-gateway";
import { MockPrepayIdProvider } from "./pagsmile/prepay";

/**
 * Com NEXT_PUBLIC_PAGSMILE_APP_ID e _PUBLIC_KEY → adaptador Pagsmile (SDK).
 * Sem eles → mock de demonstração.
 *
 * O Next só troca process.env.NEXT_PUBLIC_* quando o nome é escrito por extenso,
 * por isso cada variável é lida uma a uma.
 */
export function createGateway(scenario: PaymentScenario = "success"): PaymentGateway {
  const config = readPagsmileConfig({
    appId: process.env.NEXT_PUBLIC_PAGSMILE_APP_ID,
    publicKey: process.env.NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY,
    env: process.env.NEXT_PUBLIC_PAGSMILE_ENV,
  });

  if (config) return new PagsmileGateway(config, new MockPrepayIdProvider());
  return new MockGateway({ scenario });
}
