import { z } from "zod";

import type { AddressLookup } from "@/domain/address";
import { onlyDigits } from "@/domain/digits";

const viaCepAddress = z.object({
  logradouro: z.string(),
  bairro: z.string(),
  localidade: z.string(),
  uf: z.string(),
});

/**
 * Consulta o ViaCEP (público, sem chave, chamado direto do navegador).
 * CEPs gerais de cidade vêm com rua e bairro vazios.
 */
export const fetchAddressByCep: AddressLookup = async (cep, signal) => {
  const response = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`, { signal });
  if (!response.ok) throw new Error(`ViaCEP respondeu ${response.status}`);

  const data: unknown = await response.json();
  if (typeof data === "object" && data !== null && "erro" in data) return null;

  const { logradouro, bairro, localidade, uf } = viaCepAddress.parse(data);
  return { street: logradouro, neighborhood: bairro, city: localidade, state: uf };
};
