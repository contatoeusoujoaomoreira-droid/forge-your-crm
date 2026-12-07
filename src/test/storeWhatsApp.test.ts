import { describe, expect, it } from 'vitest';
import { productWhatsAppUrl } from '@/lib/storeWhatsApp';

describe('escolha de compra pelo WhatsApp da própria loja', () => {
  it('direciona a Clarita ao seu número provisório com produto e quantidade', () => {
    const url = new URL(productWhatsAppUrl('+55 (69) 99297-4762', 'Limpa Box 3 em 1 Clarita 300 ml', 2) || '');
    expect(url.pathname).toBe('/5569992974762');
    expect(url.searchParams.get('text')).toContain('Limpa Box 3 em 1 Clarita 300 ml');
    expect(url.searchParams.get('text')).toContain('Quantidade: 2');
  });
  it('mantém o destinatário de cada lojista sem usar o número do CRM ou da Clarita', () => {
    const url = new URL(productWhatsAppUrl('5511987654321', 'Produto por unidade') || '');
    expect(url.pathname).toBe('/5511987654321');
    expect(url.searchParams.get('text')).toContain('Quantidade: 1');
  });
  it('não inventa destinatário quando a loja não tem WhatsApp', () => {
    expect(productWhatsAppUrl('', 'Produto')).toBeNull();
    expect(productWhatsAppUrl('123', 'Produto')).toBeNull();
  });
});
