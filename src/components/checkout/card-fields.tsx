import { CreditCard } from "lucide-react";

import { Field } from "@/components/ui/field";
import type { CardFieldIds } from "@/domain/payment";

/**
 * Campos lidos diretamente pelo SDK do gateway (pelos ids). Ficam FORA do
 * React Hook Form e de qualquer estado: os dados do cartão nunca passam pelo
 * nosso código, e nada é salvo nem registrado em log.
 */
export function CardFields({ ids, disabled }: { ids: CardFieldIds; disabled?: boolean }) {
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-3"
    >
      <legend className="flex items-center gap-1.5 px-1 text-sm font-semibold">
        <CreditCard aria-hidden="true" className="size-4 text-indigo-600" />
        Cartão de crédito
      </legend>

      <Field id={ids.name} label="Nome no cartão" autoComplete="cc-name" />
      <Field
        id={ids.number}
        label="Número do cartão"
        inputMode="numeric"
        autoComplete="cc-number"
      />
      <div className="grid grid-cols-3 gap-3">
        <Field
          id={ids.expMonth}
          label="Mês"
          placeholder="MM"
          inputMode="numeric"
          autoComplete="cc-exp-month"
        />
        <Field
          id={ids.expYear}
          label="Ano"
          placeholder="AAAA"
          inputMode="numeric"
          autoComplete="cc-exp-year"
        />
        <Field id={ids.cvv} label="CVV" inputMode="numeric" autoComplete="cc-csc" />
      </div>
    </fieldset>
  );
}
