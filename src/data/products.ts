export type Product = { id: string; name: string; description: string; priceCents: number };

export const products: Product[] = [
  { id: "camiseta-basica", name: "Camiseta básica", description: "100% algodão, corte reto.", priceCents: 5990 },
  { id: "caneca-dev", name: "Caneca Dev", description: "Cerâmica 325 ml, vai ao micro-ondas.", priceCents: 3490 },
  { id: "mochila-urbana", name: "Mochila urbana", description: "Cabe notebook de 15 polegadas.", priceCents: 18990 },
  { id: "fone-bluetooth", name: "Fone Bluetooth", description: "Até 20 horas de bateria.", priceCents: 12990 },
];