import {it,expect} from 'vitest';
import {productVariants,matchesAttributes,togetherSelection} from './productOptions';
it('variações mantêm id e estoque independentes',()=>{const ps=[{id:'p',stock_qty:2,metadata:{variant_group:'camisa'}},{id:'g',stock_qty:5,metadata:{variant_group:'camisa'}},{id:'outro',stock_qty:9,metadata:{}}];expect(productVariants(ps[0],ps).map(p=>[p.id,p.stock_qty])).toEqual([['p',2],['g',5]]);});
it('atributo filtra tamanho exato',()=>{expect(matchesAttributes({metadata:{attributes:{Tamanho:'G'}}},{Tamanho:'G'})).toBe(true);expect(matchesAttributes({metadata:{attributes:{Tamanho:'P'}}},{Tamanho:'G'})).toBe(false);});
it('compre junto só usa itens disponíveis e selecionados',()=>expect(togetherSelection({id:'a',metadata:{related_product_ids:['a','b','c']}},[{id:'a'},{id:'b'}])).toEqual([{id:'b'}]));
