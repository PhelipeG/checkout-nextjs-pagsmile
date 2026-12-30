import { onlyDigits } from "./digits";

export type Address = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

/** Parte do endereço que o CEP sabe informar. */
export type CepAddress = Pick<Address, "street" | "neighborhood" | "city" | "state">;

/**
 * Contrato da busca de endereço por CEP.
 * Retorna null se o CEP não existe; lança erro se o serviço falhar.
 */
export type AddressLookup = (cep: string, signal?: AbortSignal) => Promise<CepAddress | null>;

export function isCompleteCep(value: string): boolean {
  return onlyDigits(value).length === 8;
}

/** "01001000" → "01001-000" (aceita entrada parcial, para máscara). */
export function formatCep(value: string): string {
  return onlyDigits(value)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, "$1-$2");
}
