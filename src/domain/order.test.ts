import { describe, expect, it } from "vitest";

import { createOrder } from "./order";

describe("createOrder", () => {
  it("calcula o total e envia CPF e CEP só com dígitos", () => {
    const address = {
      cep: "01001-000",
      street: "Praça da Sé",
      number: "100",
      complement: "",
      neighborhood: "Sé",
      city: "São Paulo",
      state: "SP",
    };
    const order = createOrder(
      [{ id: "1", name: "Camiseta", priceCents: 5990, quantity: 2 }],
      { name: "Ana Souza", email: "ana@example.com", cpf: "111.444.777-35" },
      address,
    );

    expect(order.totalCents).toBe(11980);
    expect(order.customer.cpf).toBe("11144477735");
    expect(order.address).toEqual({ ...address, cep: "01001000" });
  });
});
