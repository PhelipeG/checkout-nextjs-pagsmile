export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  image: string;
};

// Fotos do Unsplash (https://unsplash.com/license), copiadas para public/products/
// para a página não depender de um site externo.
export const products: Product[] = [
  {
    id: "camiseta-basica",
    name: "Camiseta básica",
    description: "100% algodão, corte reto.",
    priceCents: 5990,
    image: "/products/camiseta-basica.jpg",
  },
  {
    id: "caneca-dev",
    name: "Caneca Dev",
    description: "Cerâmica 325 ml, vai ao micro-ondas.",
    priceCents: 3490,
    image: "/products/caneca-dev.jpg",
  },
  {
    id: "mochila-urbana",
    name: "Mochila urbana",
    description: "Cabe notebook de 15 polegadas.",
    priceCents: 18990,
    image: "/products/mochila-urbana.jpg",
  },
  {
    id: "fone-bluetooth",
    name: "Fone Bluetooth",
    description: "Até 20 horas de bateria.",
    priceCents: 12990,
    image: "/products/fone-bluetooth.jpg",
  },
  {
    id: "tenis-corrida",
    name: "Tênis de corrida",
    description: "Leve, com solado amortecido.",
    priceCents: 29990,
    image: "/products/tenis-corrida.jpg",
  },
  {
    id: "smartwatch",
    name: "Smartwatch",
    description: "Pulseira de silicone e tela redonda.",
    priceCents: 49990,
    image: "/products/smartwatch.jpg",
  },
  {
    id: "oculos-de-sol",
    name: "Óculos de sol",
    description: "Armação preta, lentes polarizadas.",
    priceCents: 15990,
    image: "/products/oculos-de-sol.jpg",
  },
  {
    id: "garrafa-termica",
    name: "Garrafa térmica",
    description: "Inox 500 ml, mantém a temperatura.",
    priceCents: 7990,
    image: "/products/garrafa-termica.jpg",
  },
];
