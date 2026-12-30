import { z } from "zod";

import type { Address } from "@/lib/payment/types";
import { onlyDigits } from "@/lib/utils/cpf";

/** Parte do endereço que o CEP sabe informar. */
export type CepAddress = Pick<Address, "street" | "neighborhood" | "city" | "state">;

const viaCepAddress = z.object({
  logradouro: z.string(),
  bairro: z.string(),
  localidade: z.string(),
  uf: z.string(),
});

/** "01001000" → "01001-000" (aceita entrada parcial, para máscara). */
export function formatCep(value: string): string {
  return onlyDigits(value)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, "$1-$2");
}

/**
 * Consulta o ViaCEP (público, sem chave, chamado direto do navegador).
 * Retorna null se o CEP não existe; lança erro se o serviço falhar.
 * CEPs gerais de cidade vêm com rua e bairro vazios.
 */
export async function fetchAddressByCep(
  cep: string,
  signal?: AbortSignal,
): Promise<CepAddress | null> {
  const response = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`, { signal });
  if (!response.ok) throw new Error(`ViaCEP respondeu ${response.status}`);

  const data: unknown = await response.json();
  if (typeof data === "object" && data !== null && "erro" in data) return null;

  const { logradouro, bairro, localidade, uf } = viaCepAddress.parse(data);
  return { street: logradouro, neighborhood: bairro, city: localidade, state: uf };
}
