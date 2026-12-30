import type { CheckoutState } from "@/lib/payment/checkout-state";

type Props = {
  state: CheckoutState;
  onCancel: () => void;
  onDismiss: () => void;
  onNewOrder: () => void;
};

const box = "mt-6 rounded-md border p-4 text-sm";
const secondaryBtn =
  "mt-3 rounded-md border border-slate-400 bg-white px-3 py-1.5 font-medium hover:bg-slate-100";

export function PaymentStatus({ state, onCancel, onDismiss, onNewOrder }: Props) {
  switch (state.status) {
    case "idle":
      return null;

    case "loading":
      return (
        <div role="status" className={`${box} border-slate-300 bg-white`}>
          <p className="font-medium">Preparando o pagamento…</p>
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            Cancelar pagamento
          </button>
        </div>
      );

    case "started":
      return (
        <div role="status" className={`${box} border-blue-300 bg-blue-50`}>
          <p className="font-medium">Pagamento iniciado. Aguardando confirmação…</p>
          {state.simulated && <p className="mt-1">Modo demonstração: nenhuma cobrança real.</p>}
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            Cancelar pagamento
          </button>
        </div>
      );

    case "success":
      return (
        <div role="status" className={`${box} border-emerald-300 bg-emerald-50`}>
          <p className="text-base font-semibold">
            {state.result.simulated ? "Pedido simulado concluído" : "Pagamento aprovado"}
          </p>
          {state.result.message && <p className="mt-1">{state.result.message}</p>}
          {state.result.reference && (
            <p className="mt-1">
              Referência: <code>{state.result.reference}</code>
            </p>
          )}
          <button type="button" onClick={onNewOrder} className={secondaryBtn}>
            Novo pedido
          </button>
        </div>
      );

    case "cancelled":
      return (
        <div role="status" className={`${box} border-amber-300 bg-amber-50`}>
          <p className="font-medium">Pagamento cancelado. Nada foi cobrado.</p>
          <button type="button" onClick={onDismiss} className={secondaryBtn}>
            Entendi
          </button>
        </div>
      );

    case "failed":
      return (
        <div role="alert" className={`${box} border-red-300 bg-red-50`}>
          <p className="font-medium">Não foi possível concluir o pagamento.</p>
          <p className="mt-1">{state.message}</p>
          <button type="button" onClick={onDismiss} className={secondaryBtn}>
            Tentar novamente
          </button>
        </div>
      );
  }
}
