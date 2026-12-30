import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchAddressByCep, formatCep } from "./cep";

function stubFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("formatCep", () => {
  it("aplica a máscara e limita a 8 dígitos", () => {
    expect(formatCep("010")).toBe("010");
    expect(formatCep("01001000999")).toBe("01001-000");
  });
});

describe("fetchAddressByCep", () => {
  it("converte a resposta do ViaCEP", async () => {
    const fetchMock = stubFetch({
      logradouro: "Praça da Sé",
      bairro: "Sé",
      localidade: "São Paulo",
      uf: "SP",
    });

    await expect(fetchAddressByCep("01001-000")).resolves.toEqual({
      street: "Praça da Sé",
      neighborhood: "Sé",
      city: "São Paulo",
      state: "SP",
    });
    expect(fetchMock).toHaveBeenCalledWith("https://viacep.com.br/ws/01001000/json/", {
      signal: undefined,
    });
  });

  it("retorna null para CEP inexistente", async () => {
    stubFetch({ erro: "true" });
    await expect(fetchAddressByCep("99999999")).resolves.toBeNull();
  });

  it("lança erro quando o serviço falha", async () => {
    stubFetch({}, 500);
    await expect(fetchAddressByCep("01001000")).rejects.toThrow("500");
  });
});
