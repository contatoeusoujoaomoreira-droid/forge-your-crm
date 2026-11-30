import { describe, it, expect } from "vitest";
import { posTotal, change, goalProgress } from "./pos";
describe("PDV", () => {
  it("soma itens e aplica desconto", () => expect(posTotal([{ qty: 2, price: 10 }, { qty: 1, price: 5.5 }], 3)).toBe(22.5));
  it("total nunca fica negativo", () => expect(posTotal([{ qty: 1, price: 5 }], 10)).toBe(0));
  it("calcula troco", () => expect(change(37.5, 50)).toBe(12.5));
  it("dinheiro insuficiente não gera troco", () => expect(change(50, 20)).toBeNull());
  it("meta: progresso e teto de 100%", () => { expect(goalProgress(2500, 10000)).toBe(25); expect(goalProgress(12000, 10000)).toBe(100); });
});
