export type AuditProduct = {
  id: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  unit?: string | null;
  stock_qty: number | string;
  item_type?: string | null;
  cost_price?: number | null;
};

export type AuditLine = {
  product: AuditProduct;
  expected: number;
  counted: number;
};

export type ScanResult =
  | { status: "found"; product: AuditProduct }
  | { status: "not_found" }
  | { status: "ambiguous" };

const sameCode = (value: unknown, code: string) => String(value || "").trim().toLocaleLowerCase() === code;

/** Leitura exata evita lançar um produto parecido quando o código está incompleto. */
export function findProductByCode(products: AuditProduct[], rawCode: string): ScanResult {
  const code = rawCode.trim().toLocaleLowerCase();
  if (!code) return { status: "not_found" };
  const barcodeMatches = products.filter((p) => sameCode(p.barcode, code));
  const skuMatches = products.filter((p) => sameCode(p.sku, code));
  const matches = [...new Map([...barcodeMatches, ...skuMatches].map((p) => [p.id, p])).values()];
  if (matches.length > 1) return { status: "ambiguous" };
  return matches[0] ? { status: "found", product: matches[0] } : { status: "not_found" };
}

/** Cada bipe soma uma unidade física; o saldo do sistema fica preservado para comparação. */
export function addAuditScan(lines: AuditLine[], product: AuditProduct): AuditLine[] {
  const existing = lines.find((line) => line.product.id === product.id);
  if (existing) {
    return lines.map((line) => line.product.id === product.id ? { ...line, counted: line.counted + 1 } : line);
  }
  return [...lines, { product, expected: Number(product.stock_qty || 0), counted: 1 }];
}

export function setAuditCount(lines: AuditLine[], productId: string, value: number): AuditLine[] {
  if (!Number.isFinite(value) || value < 0) return lines;
  return lines.map((line) => line.product.id === productId ? { ...line, counted: value } : line);
}

export const auditDifference = (line: Pick<AuditLine, "expected" | "counted">) =>
  Number((line.counted - line.expected).toFixed(4));

export function auditLoss(lines:AuditLine[]):number {return Math.round(lines.reduce((sum,line)=>sum+Math.max(0,line.expected-line.counted)*Number(line.product.cost_price||0),0)*100)/100;}
export function auditReasonRequired(lines:AuditLine[]):boolean {return lines.some(line=>line.expected!==line.counted);}
