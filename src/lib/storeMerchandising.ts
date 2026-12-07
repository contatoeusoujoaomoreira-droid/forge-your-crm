type Product = { id: string; name?: string; category?: string; brand?: string; user_id?: string; price?: number; stock_qty?: number; item_type?: string; is_active?: boolean; show_in_catalog?: boolean; metadata?: Record<string, any> };
const normalize = (v: unknown) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Recommendations only select SKUs; all quantities and prices still use the existing order ledger.
export function recommendedProducts(sources: Product[], products: Product[], excluded: string[] = [], limit = 4): Product[] {
  const cleaning = (p: Product) => /limp|cloro|desengord|percarbonato|detergente|amaciante/.test(normalize(p.name)) && /banheiro|cozinha|lavanderia|pisos|superficies|estofados|limpeza/.test(normalize(p.category));
  const blocked = new Set([...excluded, ...sources.map(p => p.id)]);
  return products.map((p, index) => {
    if (blocked.has(p.id) || (!Number.isFinite(Number(p.stock_qty)) || Number(p.stock_qty) <= 0) || p.is_active === false || p.show_in_catalog === false || p.item_type === 'service') return { p, score: 0, index };
    let score = 0;
    for (const source of sources) {
      if (source.user_id && p.user_id && source.user_id !== p.user_id) continue;
      if (source.metadata?.variant_group && source.metadata.variant_group === p.metadata?.variant_group) continue;
      if (source.metadata?.related_product_ids?.includes(p.id)) { score = Math.max(score, 100); continue; }
      if (source.metadata?.recommendation_mode === 'manual') continue;
      const category = normalize(source.category), other = normalize(p.category);
      if (category && other && category === other) score = Math.max(score, 30 + (source.brand && source.brand === p.brand ? 5 : 0));
      else if (category && other && category.split(' / ')[0] === other.split(' / ')[0]) score = Math.max(score, 20);
      else if (cleaning(source) && cleaning(p)) score = Math.max(score, 10);
    }
    return { p, score, index };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.index - b.index).slice(0, Math.max(0, limit)).map(x => x.p);
}

export function productOffer(p: Product, now = Date.now()) {
  const m = p.metadata || {}, reference = Number(m.compare_at_price), price = Number(p.price);
  const end = m.offer_ends_at ? Date.parse(m.offer_ends_at) : null;
  if (!Number.isFinite(reference) || !Number.isFinite(price) || price <= 0 || reference <= price || (end !== null && (!Number.isFinite(end) || end <= now))) return null;
  return { reference, percent: Math.round((1 - price / reference) * 100), end };
}

export function productInstallment(p: Product) {
  const count = Number(p.metadata?.installment_count), value = Number(p.metadata?.installment_value), price = Number(p.price);
  if (!Number.isInteger(count) || count < 2 || count > 12 || !Number.isFinite(value) || value <= 0 || value * count < price - .01) return null;
  return { count, value, interest: value * count > price + .01 };
}

export function storeSocialLinks(config: any): { key: string; label: string; url: string }[] {
  const networks = [['instagram', 'Instagram', 'instagram.com'], ['facebook', 'Facebook', 'facebook.com'], ['youtube', 'YouTube', 'youtube.com'], ['linkedin', 'LinkedIn', 'linkedin.com']] as const;
  return networks.flatMap(([key, label, host]) => {
    const raw = config?.[key] ?? config?.social_links?.[key];
    try { const u = new URL(raw); return u.protocol === 'https:' && !u.username && !u.password && (u.hostname === host || u.hostname.endsWith('.' + host)) ? [{ key, label, url: u.href }] : []; } catch { return []; }
  });
}