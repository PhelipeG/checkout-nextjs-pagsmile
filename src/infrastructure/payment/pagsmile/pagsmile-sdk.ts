import type { CardFieldIds } from "@/domain/payment";

export const PAGSMILE_SDK_URL = "https://res.pagsmile.com/lib/js/pagsmile.min.js";

/** IDs dos inputs do cartão: o SDK lê os valores direto destes elementos. */
export const CARD_FIELD_IDS: CardFieldIds = {
  name: "card-name",
  number: "card-number",
  expMonth: "exp-month",
  expYear: "exp-year",
  cvv: "card-cvv",
};

export type PagsmileClient = {
  createOrder(extra?: {
    email?: string;
    phone?: string;
    postal_code?: string;
    /** CPF no Brasil. */
    payer_id?: string;
  }): Promise<{ status: string; query?: boolean }>;
};

export type PagsmileGlobal = {
  setPublishableKey(options: {
    app_id: string;
    public_key: string;
    env: "sandbox" | "prod";
    region_code: "BRA";
    prepay_id: string;
    fields: Record<
      "card_name" | "card_number" | "expiration_month" | "expiration_year" | "cvv",
      { id_selector: string }
    >;
  }): Promise<PagsmileClient>;
};

declare global {
  interface Window {
    Pagsmile?: PagsmileGlobal;
  }
}

let loading: Promise<PagsmileGlobal> | null = null;

/** Injeta o script da Pagsmile uma única vez e devolve o objeto global. */
export function loadPagsmileSdk(): Promise<PagsmileGlobal> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SDK só roda no navegador"));
  }
  if (window.Pagsmile) return Promise.resolve(window.Pagsmile);
  if (loading) return loading;

  loading = new Promise<PagsmileGlobal>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PAGSMILE_SDK_URL;
    script.async = true;
    script.onload = () =>
      window.Pagsmile
        ? resolve(window.Pagsmile)
        : reject(new Error("SDK carregou, mas window.Pagsmile não existe"));
    script.onerror = () => reject(new Error("Falha ao carregar o SDK da Pagsmile"));
    document.head.appendChild(script);
  }).catch((error) => {
    loading = null; // permite tentar de novo
    throw error;
  });

  return loading;
}
