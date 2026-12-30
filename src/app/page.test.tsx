import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("mostra o título da loja", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: /minha loja/i })).toBeInTheDocument();
  });
});
