// Regras de preço do carrinho (promoção, cupom e frete). Usado pela loja e pelo servidor.
export type ShippingZone = { name: string; fee: number };
export type StorePricingConfig = {
  promo?: { enabled?: boolean; min_qty?: number; percent?: number };
  shipping?: { pickup?: boolean; free_above?: number; zones?: ShippingZone[] };
};
export type CouponRule = { discount_type: 'percent' | 'fixed'; discount_value: number; min_order?: number };
export type QuoteInput = {
  subtotal: number; physicalSubtotal: number; physicalQty: number;
  config?: StorePricingConfig | null; deliveryFee?: number;
  method?: string; hasAddress?: boolean; coupon?: CouponRule | null;
};
const r2 = (n: number) => Math.round(n * 100) / 100;

export function shippingOptions(config: StorePricingConfig | null | undefined, deliveryFee = 0) {
  const s = config?.shipping || {};
  const opts: { id: string; label: string; fee: number; needsAddress: boolean }[] = [];
  const zones = (s.zones || []).filter(z => z?.name?.trim());
  if (zones.length) zones.forEach((z, i) => opts.push({ id: `zone:${i}`, label: z.name.trim(), fee: Math.max(0, Number(z.fee) || 0), needsAddress: true }));
  else opts.push({ id: 'delivery', label: 'Entrega no endereço', fee: Math.max(0, Number(deliveryFee) || 0), needsAddress: true });
  if (s.pickup) opts.push({ id: 'pickup', label: 'Retirar na loja', fee: 0, needsAddress: false });
  return opts;
}

export function validateShippingChoice(options:ReturnType<typeof shippingOptions>,method:string|undefined,address:string|undefined) {
  const option=options.find(o=>o.id===(method||options[0]?.id));
  if(!option||(option.needsAddress&&!address?.trim()))throw new Error('Confirme a forma de entrega e informe o endereço completo.');
  return option;
}
export function quote(i: QuoteInput) {
  const p = i.config?.promo;
  const promo = p?.enabled && Number(p.min_qty) > 0 && i.physicalQty >= Number(p.min_qty)
    ? r2(i.physicalSubtotal * Math.min(100, Math.max(0, Number(p.percent) || 0)) / 100) : 0;
  const base = r2(i.subtotal - promo);
  let couponDiscount = 0; let couponError = '';
  if (i.coupon) {
    if (base < Number(i.coupon.min_order || 0)) couponError = 'Valor mínimo para este cupom não atingido.';
    else couponDiscount = i.coupon.discount_type === 'percent'
      ? r2(base * Math.min(100, Number(i.coupon.discount_value)) / 100)
      : r2(Math.min(base, Number(i.coupon.discount_value)));
  }
  const discount = r2(promo + couponDiscount);
  const afterDiscount = r2(i.subtotal - discount);
  let fee = 0;
  if (i.physicalSubtotal > 0) {
    const opt = shippingOptions(i.config, i.deliveryFee).find(o => o.id === (i.method || 'delivery'));
    if (opt) fee = opt.fee;
    const free = Number(i.config?.shipping?.free_above || 0);
    if (free > 0 && afterDiscount >= free) fee = 0;
  }
  return { promo, couponDiscount, couponError, discount, fee, total: r2(afterDiscount + fee) };
}
