export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  image: string;
};

// Fotos do Unsplash (licença livre), carregadas direto do CDN deles.
export const products: Product[] = [
  {
    id: "camiseta-basica",
    name: "Camiseta básica",
    description: "100% algodão, corte reto.",
    priceCents: 5990,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "caneca-dev",
    name: "Caneca Dev",
    description: "Cerâmica 325 ml, vai ao micro-ondas.",
    priceCents: 3490,
    image:
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "mochila-urbana",
    name: "Mochila urbana",
    description: "Cabe notebook de 15 polegadas.",
    priceCents: 18990,
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "fone-bluetooth",
    name: "Fone Bluetooth",
    description: "Até 20 horas de bateria.",
    priceCents: 12990,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "tenis-corrida",
    name: "Tênis de corrida",
    description: "Leve, com solado amortecido.",
    priceCents: 29990,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "smartwatch",
    name: "Smartwatch",
    description: "Pulseira de silicone e tela redonda.",
    priceCents: 49990,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "oculos-de-sol",
    name: "Óculos de sol",
    description: "Armação preta, lentes polarizadas.",
    priceCents: 15990,
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
  {
    id: "garrafa-termica",
    name: "Garrafa térmica",
    description: "Inox 500 ml, mantém a temperatura.",
    priceCents: 7990,
    image:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&h=450&fit=crop&q=75&fm=jpg",
  },
];
