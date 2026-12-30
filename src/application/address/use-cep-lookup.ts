"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { type AddressLookup, type CepAddress, isCompleteCep } from "@/domain/address";
import { onlyDigits } from "@/domain/digits";

export type CepStatus = "idle" | "loading" | "found" | "not_found" | "error";

const TIMEOUT_MS = 8000;
const EMPTY: CepAddress = { street: "", neighborhood: "", city: "", state: "" };

export function useCepLookup(lookup: AddressLookup, onAddress: (address: CepAddress) => void) {
  const [status, setStatus] = useState<CepStatus>("idle");
  const abortRef = useRef<AbortController | null>(null);
  const requestedRef = useRef(""); // último CEP consultado
  const filledRef = useRef(""); // CEP que preencheu os campos
  const toastRef = useRef<string | number | undefined>(undefined); // consulta em andamento

  function abortCurrent() {
    abortRef.current?.abort();
    if (toastRef.current !== undefined) toast.dismiss(toastRef.current);
    toastRef.current = undefined;
  }

  /** `force` repete a consulta do mesmo CEP (botão "Buscar CEP"). */
  async function search(cep: string, { force = false } = {}) {
    const digits = onlyDigits(cep);
    if (!force && digits === requestedRef.current) return;
    requestedRef.current = digits;

    abortCurrent(); // uma resposta antiga não pode sobrescrever a nova
    if (!isCompleteCep(digits)) {
      setStatus("idle");
      if (force) toast.warning("Digite os 8 dígitos do CEP");
      return;
    }

    // Trocou de CEP: o endereço preenchido antes não vale mais.
    if (filledRef.current && filledRef.current !== digits) {
      filledRef.current = "";
      onAddress(EMPTY);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("loading");
    const id = toast.loading("Buscando endereço…");
    toastRef.current = id;
    const finish = (result: CepStatus) => {
      setStatus(result);
      toastRef.current = undefined;
      if (result === "found") toast.success("Endereço preenchido", { id });
      if (result === "not_found") toast.warning("CEP não encontrado", { id });
      if (result === "error") toast.error("Falha ao consultar o CEP", { id });
    };
    const timeout = setTimeout(() => {
      controller.abort();
      finish("error");
    }, TIMEOUT_MS);

    try {
      const address = await lookup(digits, controller.signal);
      if (controller.signal.aborted) return;
      if (address) {
        filledRef.current = digits;
        onAddress(address);
        finish("found");
      } else {
        finish("not_found");
      }
    } catch {
      if (!controller.signal.aborted) finish("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  useEffect(
    () => () => {
      abortRef.current?.abort();
      if (toastRef.current !== undefined) toast.dismiss(toastRef.current);
    },
    [],
  );

  return { status, search };
}
