"use client";

import { FlaskConical } from "lucide-react";

import { createGateway } from "@/lib/payment/create-gateway";

/** Aviso na barra superior enquanto o pagamento for simulado. */
export function DemoBadge() {
  if (!createGateway().isMock) return null;

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
      <FlaskConical aria-hidden="true" className="size-3.5 text-amber-700" />
      <span className="sm:hidden">Demo</span>
      <span className="hidden sm:inline">Modo demonstração</span>
    </span>
  );
}
