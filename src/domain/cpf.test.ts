import { describe, expect, it } from "vitest";

import { formatCpf, isValidCpf } from "./cpf";
import { onlyDigits } from "./digits";

describe("cpf", () => {
  it("aceita CPF válido, com ou sem máscara", () => {
    expect(isValidCpf("11144477735")).toBe(true);
    expect(isValidCpf("111.444.777-35")).toBe(true);
  });

  it("rejeita dígito verificador errado", () => {
    expect(isValidCpf("11144477736")).toBe(false);
  });

  it("rejeita tamanho errado e sequências repetidas", () => {
    expect(isValidCpf("1114447773")).toBe(false);
    expect(isValidCpf("11111111111")).toBe(false);
    expect(isValidCpf("")).toBe(false);
  });

  it("formata enquanto digita", () => {
    expect(formatCpf("111")).toBe("111");
    expect(formatCpf("1114")).toBe("111.4");
    expect(formatCpf("111444777")).toBe("111.444.777");
    expect(formatCpf("11144477735")).toBe("111.444.777-35");
    expect(formatCpf("111444777359999")).toBe("111.444.777-35");
  });

  it("onlyDigits remove a máscara", () => {
    expect(onlyDigits("111.444.777-35")).toBe("11144477735");
  });
});
