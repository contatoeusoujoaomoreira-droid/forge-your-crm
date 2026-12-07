import { describe, expect, it } from 'vitest';
import { deliveryNotes } from '@/lib/storeDelivery';

describe('preferência de entrega', () => {
  it('registra data e melhor horário com as observações', () => {
    expect(deliveryNotes('Portão azul', true, '2026-12-10', '14:30')).toBe('Entrega preferida: 10/12/2026 às 14:30 (a confirmar pela loja).\nPortão azul');
  });
  it('não leva horário de entrega para retirada', () => {
    expect(deliveryNotes('Vou retirar', false, '2026-12-10', '14:30')).toBe('Vou retirar');
  });
  it('permite comprar sem preferência de horário', () => {
    expect(deliveryNotes('', true, '', '')).toBe('');
  });
});