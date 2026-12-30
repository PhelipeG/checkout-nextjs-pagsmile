import { describe, expect, it } from "vitest";

import { addItem, countItems, MAX_QUANTITY, removeItem, setQuantity, totalCents } from "./cart";
import type { Product } from "./product";

const product = (id: string, priceCents: number): Product => ({
  id,
  name: id,
  description: "",
  priceCents,
  image: "",
});
const camiseta = product("camiseta", 5990);
const caneca = product("caneca", 3490);

describe("cart", () => {
  it("adiciona item novo com quantidade 1", () => {
    const cart = addItem([], camiseta);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(1);
  });

  it("incrementa a quantidade ao adicionar o mesmo produto", () => {
    const cart = addItem(addItem([], camiseta), camiseta);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(2);
  });

  it("não muta o carrinho original", () => {
    const original = addItem([], camiseta);
    addItem(original, camiseta);
    expect(original[0].quantity).toBe(1);
  });

  it("limita a quantidade máxima", () => {
    const cart = setQuantity(addItem([], camiseta), camiseta.id, 999);
    expect(cart[0].quantity).toBe(MAX_QUANTITY);
  });

  it("quantidade 0 remove o item", () => {
    const cart = setQuantity(addItem([], camiseta), camiseta.id, 0);
    expect(cart).toHaveLength(0);
  });

  it("remove item pelo id", () => {
    const cart = removeItem(addItem(addItem([], camiseta), caneca), camiseta.id);
    expect(cart.map((i) => i.id)).toEqual([caneca.id]);
  });

  it("soma o total em centavos, sem erro de ponto flutuante", () => {
    const cart = setQuantity(addItem(addItem([], camiseta), caneca), camiseta.id, 3);
    expect(totalCents(cart)).toBe(5990 * 3 + 3490);
  });

  it("conta as unidades, não os produtos diferentes", () => {
    const cart = setQuantity(addItem(addItem([], camiseta), caneca), camiseta.id, 3);
    expect(countItems(cart)).toBe(4);
  });
});
