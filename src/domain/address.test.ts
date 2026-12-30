import { describe, expect, it } from "vitest";

import { formatCep } from "./address";

describe("formatCep", () => {
  it("aplica a máscara e limita a 8 dígitos", () => {
    expect(formatCep("010")).toBe("010");
    expect(formatCep("01001000999")).toBe("01001-000");
  });
});
