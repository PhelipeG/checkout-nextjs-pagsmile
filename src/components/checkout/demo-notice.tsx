"use client";

import { FlaskConical } from "lucide-react";
import { toast } from "sonner";

import { useCheckoutStore } from "@/application/checkout/checkout-store";
import type { PaymentGateway, PaymentScenario } from "@/domain/payment";

type Props = { gateway: PaymentGateway; disabled?: boolean };

/** Explica que o pagamento é simulado e, se o gateway permitir, escolhe o resultado. */
export function DemoNotice({ gateway, disabled }: Props) {
  const scenario = useCheckoutStore((s) => s.scenario);
  const setScenario = useCheckoutStore((s) => s.setScenario);

  function handleScenarioChange(value: PaymentScenario) {
    setScenario(value);
    const label = value === "success" ? "pagamento aprovado" : "pagamento com falha";
    toast.info(`Simulação: ${label}`, { id: "scenario" });
  }

  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">
      <p className="flex items-center gap-2 font-semibold">
        <FlaskConical aria-hidden="true" className="size-4 text-amber-700" />
        Modo demonstração
      </p>
      {gateway.supportsScenarios ? (
        <>
          <p className="mt-1">
            Sem credenciais da Pagsmile, este pagamento é simulado. Nenhuma cobrança real é feita.
          </p>
          <label htmlFor="scenario" className="mt-2 block font-medium">
            Cenário da simulação
          </label>
          <select
            id="scenario"
            value={scenario}
            disabled={disabled}
            onChange={(e) => handleScenarioChange(e.target.value as PaymentScenario)}
            className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-2 disabled:opacity-50"
          >
            <option value="success">Pagamento aprovado</option>
            <option value="failed">Pagamento com falha</option>
          </select>
        </>
      ) : (
        <p className="mt-1">
          SDK da {gateway.name} com prepay_id simulado: a criação da ordem exige servidor, que este
          front-end não tem. Nenhuma cobrança real é feita.
        </p>
      )}
    </div>
  );
}
