import { MockGateway, type MockScenario } from "./mock-gateway";
import type { PaymentGateway } from "./types";

/** Único lugar que decide QUAL gateway a UI usa. Quando o adaptador Pagsmile
 *  existir, ele entra aqui, escolhido pelas variáveis NEXT_PUBLIC_*. */
export function createGateway(scenario: MockScenario = "success"): PaymentGateway {
  return new MockGateway({ scenario });
}