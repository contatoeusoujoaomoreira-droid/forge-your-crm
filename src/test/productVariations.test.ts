import {describe,it,expect} from 'vitest';
import {hasProductVariations,productVariants} from '../lib/productOptions';
const simple={id:'vassoura',unit:'un',metadata:{}};
const sku=(id:string,attribute:string,value:string)=>({id,metadata:{variant_group:'grade',attributes:{[attribute]:value}}});
describe('variações opcionais',()=>{
  it('produto por unidade não exige variação',()=>{expect(hasProductVariations(simple)).toBe(false);expect(productVariants(simple,[simple])).toEqual([]);});
  it('preserva tamanhos P M G como SKUs independentes',()=>{const rows=['P','M','G'].map(v=>sku(v,'Tamanho',v));expect(productVariants(rows[0],rows).map(p=>p.metadata.attributes.Tamanho)).toEqual(['P','M','G']);});
  it('suporta volumes 500ml 1L 5L',()=>{const rows=['500ml','1L','5L'].map(v=>sku(v,'Volume',v));expect(productVariants(rows[0],rows).map(p=>p.metadata.attributes.Volume)).toEqual(['500ml','1L','5L']);});
  it.each(['Fragrância','Sabor'])('suporta atributo %s',attribute=>{const rows=[sku('a',attribute,'A'),sku('b',attribute,'B')];expect(productVariants(rows[0],rows)).toHaveLength(2);});
  it('desativar variações mantém metadados mas exclui seleção',()=>{const a=sku('a','Volume','1L');const b={...sku('b','Volume','5L'),metadata:{...sku('b','Volume','5L').metadata,has_variations:false}};expect(productVariants(b,[a,b])).toEqual([]);expect(productVariants(a,[a,b]).map(p=>p.id)).toEqual(['a']);expect(b.metadata.attributes.Volume).toBe('5L');});
});
