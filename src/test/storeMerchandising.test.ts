import { describe, it, expect } from 'vitest';
import { recommendedProducts, productOffer, productInstallment, storeSocialLinks } from '@/lib/storeMerchandising';
const source = { id: 'box', category: 'Limpeza / Banheiro', user_id: 'clarita', metadata: { related_product_ids: ['pano'] } };
const products = [source, { id: 'limpa', category: 'Limpeza / Banheiro', stock_qty: 10 }, { id: 'pano', category: 'Acessórios', stock_qty: 5 }, { id: 'roupa', category: 'Limpeza / Lavanderia', stock_qty: 8 }, { id: 'vinho', category: 'Bebidas', stock_qty: 20 }, { id: 'sem', category: source.category, stock_qty: 0 }, { id: 'outro', category: source.category, stock_qty: 10, user_id: 'outra-loja' }];
describe('sugestões de compra', () => {
  it('prioriza complementos selecionados e categorias compatíveis, sem itens alheios ou esgotados', () => expect(recommendedProducts([source], products).map(p => p.id)).toEqual(['pano', 'limpa', 'roupa']));
  it('não adiciona nem recomenda itens já presentes na cesta', () => expect(recommendedProducts([source], products, ['pano', 'limpa']).map(p => p.id)).toEqual(['roupa']));
  it('respeita seleção somente manual', () => expect(recommendedProducts([{ ...source, metadata: { ...source.metadata, recommendation_mode: 'manual' } }], products).map(p => p.id)).toEqual(['pano']));
});
it('oferta usa o preço do catálogo e desaparece quando expira', () => {
  const p = { id: 'p', price: 10, metadata: { compare_at_price: 20, offer_ends_at: '2026-12-10T15:00:00Z' } };
  expect(productOffer(p, Date.parse('2026-12-07'))?.percent).toBe(50);
  expect(productOffer(p, Date.parse('2026-12-11'))).toBeNull();
  expect(productOffer({ ...p, metadata: { compare_at_price: 5 } })).toBeNull();
});
it('parcelamento não inventa valores ou promete soma inferior ao preço', () => {
  expect(productInstallment({ id: 'p', price: 60 })).toBeNull();
  expect(productInstallment({ id: 'p', price: 60, metadata: { installment_count: 3, installment_value: 20 } })).toEqual({ count: 3, value: 20, interest: false });
  expect(productInstallment({ id: 'p', price: 60, metadata: { installment_count: 3, installment_value: 10 } })).toBeNull();
});
it('redes sociais rejeitam links inseguros e domínios parecidos', () => {
  expect(storeSocialLinks({ instagram: 'https://www.instagram.com/clarita_limp' })[0]?.label).toBe('Instagram');
  expect(storeSocialLinks({ instagram: 'https://instagram.com.evil.test' })).toEqual([]);
});
it("sugere complementos da linha de limpeza mesmo em ambientes diferentes", () => { const p = {id:"desengord",name:"Desengordurante Clarita",category:"Cozinha",stock_qty:10}; const other = {id:"piso",name:"Limpador Multiuso Clarita",category:"Pisos e superfícies",stock_qty:5}; expect(recommendedProducts([p],[p,other,{id:"vinho",name:"Vinho",category:"Bebidas",stock_qty:10}]).map(p=>p.id)).toEqual(["piso"]); });

it("não recomenda estoque desconhecido",()=>expect(recommendedProducts([source],[{id:"sem-estoque",category:source.category}])).toEqual([]));
it("edição das redes sociais prevalece sobre configurações antigas e permite remover o link",()=>{expect(storeSocialLinks({instagram:"",social_links:{instagram:"https://www.instagram.com/clarita_limp"}})).toEqual([]);});
