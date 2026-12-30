export type Product = {
  id: string;
  name: string;
  description: string;
  /** Preço em centavos (inteiro) para evitar erro de ponto flutuante. */
  priceCents: number;
  image: string;
};
