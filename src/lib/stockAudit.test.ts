import { describe, expect, it } from "vitest";
import { addAuditScan, auditDifference, findProductByCode, setAuditCount, type AuditProduct } from "./stockAudit";

const product: AuditProduct = { id: "p1", name: "Detergente 5L", sku: "DET-5L", barcode: "7891234567890", stock_qty: 10, unit: "un" };

describe("Auditoria de estoque por código", () => {
  it("cada bipe do mesmo produto soma uma unidade contada", () => {
    const once = addAuditScan([], product);
    const twice = addAuditScan(once, product);
    expect(once[0]).toMatchObject({ expected: 10, counted: 1 });
    expect(twice).toHaveLength(1);
    expect(twice[0].counted).toBe(2);
    expect(twice[0].expected).toBe(10);
  });

  it("localiza somente código de barras ou SKU completo", () => {
    expect(findProductByCode([product], "7891234567890")).toEqual({ status: "found", product });
    expect(findProductByCode([product], " det-5l ")).toEqual({ status: "found", product });
    expect(findProductByCode([product], "789123").status).toBe("not_found");
  });

  it("não escolhe sozinho quando dois produtos têm o mesmo código", () => {
    const other = { ...product, id: "p2", name: "Outro produto" };
    expect(findProductByCode([product, other], product.barcode!).status).toBe("ambiguous");
  });

  it("mostra sobra, falta e contagem sem divergência", () => {
    expect(auditDifference({ expected: 10, counted: 12 })).toBe(2);
    expect(auditDifference({ expected: 10, counted: 8 })).toBe(-2);
    expect(auditDifference({ expected: 10, counted: 10 })).toBe(0);
  });

  it("aceita correção manual, mas rejeita quantidade negativa", () => {
    const lines = addAuditScan([], product);
    expect(setAuditCount(lines, product.id, 7)[0].counted).toBe(7);
    expect(setAuditCount(lines, product.id, -1)[0].counted).toBe(1);
  });
});
