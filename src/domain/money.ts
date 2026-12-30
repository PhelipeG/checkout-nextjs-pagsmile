const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 5990 → "R$ 59,90" (o dado fica em centavos; só a exibição usa reais). */
export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}
