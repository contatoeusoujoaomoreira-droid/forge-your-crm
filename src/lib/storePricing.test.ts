import { describe, it, expect } from 'vitest';
import { quote, shippingOptions, validateShippingChoice } from '../../supabase/functions/_shared/storePricing';
const base = { subtotal: 200, physicalSubtotal: 200, physicalQty: 4, hasAddress: true };
describe('preço do carrinho', () => {
  it('cupom de 10% tira R$ 20 de R$ 200', () => expect(quote({ ...base, coupon: { discount_type: 'percent', discount_value: 10 } }).total).toBe(180));
  it('cupom fixo não passa do valor da compra', () => expect(quote({ ...base, subtotal: 30, physicalSubtotal: 30, coupon: { discount_type: 'fixed', discount_value: 50 } }).total).toBe(0));
  it('cupom recusado abaixo do mínimo', () => expect(quote({ ...base, coupon: { discount_type: 'fixed', discount_value: 10, min_order: 300 } }).couponDiscount).toBe(0));
  it('promoção leve mais pague menos aplica a partir da quantidade', () => expect(quote({ ...base, config: { promo: { enabled: true, min_qty: 3, percent: 5 } } }).promo).toBe(10));
  it('frete grátis acima do valor', () => expect(quote({ ...base, deliveryFee: 15, config: { shipping: { free_above: 150 } } }).fee).toBe(0));
  it('frete da região escolhida', () => expect(quote({ ...base, method: 'zone:1', config: { shipping: { zones: [{ name: 'Centro', fee: 5 }, { name: 'Zona Rural', fee: 25 }] } } }).fee).toBe(25));
  it('retirar na loja não cobra frete', () => expect(quote({ ...base, deliveryFee: 15, method: 'pickup', hasAddress: false, config: { shipping: { pickup: true } } }).fee).toBe(0));
  it('retirada só aparece quando ligada', () => expect(shippingOptions({}, 10).map(o => o.id)).toEqual(['delivery']));
  it('exibe a taxa de entrega antes de preencher o endereço',()=>expect(quote({...base,deliveryFee:15,hasAddress:false}).fee).toBe(15));
  it('entrega exige endereço antes de reservar pedido',()=>expect(()=>validateShippingChoice(shippingOptions({},15),'delivery','')).toThrow('endereço'));
  it('retirada permite ausência de endereço quando habilitada',()=>expect(validateShippingChoice(shippingOptions({shipping:{pickup:true}},15),'pickup','').fee).toBe(0));
  it('não aceita modalidade de entrega indisponível',()=>expect(()=>validateShippingChoice(shippingOptions({},15),'pickup','')).toThrow());
});
