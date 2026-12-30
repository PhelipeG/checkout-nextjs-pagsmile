import { describe, expect, it } from "vitest";

import { customerSchema } from "./checkout-schema";

const valid = { name: "Ana Souza", email: "ana@example.com", cpf: "111.444.777-35" };

function firstError(data: unknown, field: string) {
  const r = customerSchema.safeParse(data);
  if (r.success) return undefined;
  return r.error.issues.find((i) => i.path[0] === field)?.message;
}

describe("customerSchema", () => {
  it("aceita dados válidos", () => {
    expect(customerSchema.safeParse(valid).success).toBe(true);
  });

  it("exige nome e sobrenome", () => {
    expect(firstError({ ...valid, name: "Ana" }, "name")).toBe("Informe nome e sobrenome");
    expect(firstError({ ...valid, name: "A" }, "name")).toBe("Informe seu nome completo");
  });

  it("rejeita e-mail inválido", () => {
    expect(firstError({ ...valid, email: "ana@" }, "email")).toBe("E-mail inválido");
  });

  it("rejeita CPF inválido", () => {
    expect(firstError({ ...valid, cpf: "111.444.777-36" }, "cpf")).toBe("CPF inválido");
  });
});
