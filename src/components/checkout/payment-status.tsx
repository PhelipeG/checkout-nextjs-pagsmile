import { Ban, CircleCheck, CircleX, LoaderCircle, RotateCcw, ShoppingBag, X } from "lucide-react";

import type { CheckoutState } from "@/application/checkout/checkout-store";

type Props = {
  state: CheckoutState;
  onCancel: () => void;
  onDismiss: () => void;
  onNewOrder: () => void;
};

const box = "rounded-2xl border p-4 text-sm";
const title = "flex items-center gap-2 font-semibold";
const secondaryBtn =
  "mt-3 inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 font-medium transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600";

export function PaymentStatus({ state, onCancel, onDismiss, onNewOrder }: Props) {
  switch (state.status) {
    case "idle":
      return null;

    case "loading":
      return (
        <div role="status" className={`${box} border-slate-300 bg-white`}>
          <p className={title}>
            <LoaderCircle aria-hidden="true" className="size-5 shrink-0 animate-spin" />
            Preparando o pagamento…
          </p>
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            <X aria-hidden="true" className="size-4" />
            Cancelar pagamento
          </button>
        </div>
      );

    case "started":
      return (
        <div role="status" className={`${box} border-blue-300 bg-blue-50`}>
          <p className={title}>
            <LoaderCircle
              aria-hidden="true"
              className="size-5 shrink-0 animate-spin text-blue-700"
            />
            Pagamento iniciado. Aguardando confirmação…
          </p>
          {state.simulated && <p className="mt-1">Modo demonstração: nenhuma cobrança real.</p>}
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            <X aria-hidden="true" className="size-4" />
            Cancelar pagamento
          </button>
        </div>
      );

    case "success":
      return (
        <div role="status" className={`${box} border-emerald-300 bg-emerald-50`}>
          <p className={`${title} text-base`}>
            <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-emerald-700" />
            {state.result.simulated ? "Pedido simulado concluído" : "Pagamento aprovado"}
          </p>
          {state.result.message && <p className="mt-1">{state.result.message}</p>}
          {state.result.reference && (
            <p className="mt-1 break-all">
              Referência: <code>{state.result.reference}</code>
            </p>
          )}
          <button type="button" onClick={onNewOrder} className={secondaryBtn}>
            <ShoppingBag aria-hidden="true" className="size-4" />
            Novo pedido
          </button>
        </div>
      );

    case "cancelled":
      return (
        <div role="status" className={`${box} border-amber-300 bg-amber-50`}>
          <p className={title}>
            <Ban aria-hidden="true" className="size-5 shrink-0 text-amber-700" />
            Pagamento cancelado. Nada foi cobrado.
          </p>
          <button type="button" onClick={onDismiss} className={secondaryBtn}>
            Entendi
          </button>
        </div>
      );

    case "failed":
      return (
        <div role="alert" className={`${box} border-red-300 bg-red-50`}>
          <p className={title}>
            <CircleX aria-hidden="true" className="size-5 shrink-0 text-red-700" />
            Não foi possível concluir o pagamento.
          </p>
          <p className="mt-1">{state.message}</p>
          <button type="button" onClick={onDismiss} className={secondaryBtn}>
            <RotateCcw aria-hidden="true" className="size-4" />
            Tentar novamente
          </button>
        </div>
      );
  }
}
