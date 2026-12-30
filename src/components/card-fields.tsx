import { CARD_FIELD_IDS } from "@/lib/payment/pagsmile-sdk";

const inputClass =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 disabled:opacity-50";

/**
 * Campos lidos diretamente pelo SDK da Pagsmile (pelos ids). Ficam FORA do
 * React Hook Form e de qualquer estado: os dados do cartão nunca passam pelo
 * nosso código, e nada é salvo nem registrado em log.
 */
export function CardFields({ disabled }: { disabled?: boolean }) {
  return (
    <fieldset className="space-y-4 rounded-md border border-slate-200 p-3">
      <legend className="px-1 text-sm font-semibold">Cartão de crédito</legend>

      <div>
        <label htmlFor={CARD_FIELD_IDS.name} className="text-sm font-medium">
          Nome no cartão
        </label>
        <input
          id={CARD_FIELD_IDS.name}
          autoComplete="cc-name"
          disabled={disabled}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor={CARD_FIELD_IDS.number} className="text-sm font-medium">
          Número do cartão
        </label>
        <input
          id={CARD_FIELD_IDS.number}
          inputMode="numeric"
          autoComplete="cc-number"
          disabled={disabled}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor={CARD_FIELD_IDS.expMonth} className="text-sm font-medium">
            Mês
          </label>
          <input
            id={CARD_FIELD_IDS.expMonth}
            inputMode="numeric"
            placeholder="MM"
            autoComplete="cc-exp-month"
            disabled={disabled}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={CARD_FIELD_IDS.expYear} className="text-sm font-medium">
            Ano
          </label>
          <input
            id={CARD_FIELD_IDS.expYear}
            inputMode="numeric"
            placeholder="AAAA"
            autoComplete="cc-exp-year"
            disabled={disabled}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={CARD_FIELD_IDS.cvv} className="text-sm font-medium">
            CVV
          </label>
          <input
            id={CARD_FIELD_IDS.cvv}
            inputMode="numeric"
            autoComplete="cc-csc"
            disabled={disabled}
            className={inputClass}
          />
        </div>
      </div>
    </fieldset>
  );
}
