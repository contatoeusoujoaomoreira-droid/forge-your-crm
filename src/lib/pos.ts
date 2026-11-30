/** Regras do PDV Balcão e da meta mensal (puras, testáveis). */
export const posTotal = (lines: { qty: number; price: number }[], discount = 0) =>
  Math.max(0, Math.round((lines.reduce((s, l) => s + l.qty * l.price, 0) - (Number(discount) || 0)) * 100) / 100);

/** Troco em dinheiro; null quando o valor entregue não cobre o total. */
export const change = (total: number, paid: number) => (paid >= total ? Math.round((paid - total) * 100) / 100 : null);

/** Percentual da meta (0–100). */
export const goalProgress = (sold: number, goal: number) => (goal > 0 ? Math.min(100, Math.round((sold / goal) * 100)) : 0);
