import { describe, expect, it } from "vitest";

import { formatBRL } from "./money";

describe("formatBRL", () => {
  it("formata centavos em reais", () => {
    expect(formatBRL(5990).replace(/\s/g, " ")).toBe("R$ 59,90");
  });
});
