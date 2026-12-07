import { it, expect } from 'vitest';
import { newsletterInput, NEWSLETTER_HOURLY_LIMIT } from '../../supabase/functions/_shared/storeNewsletter';
it('cadastro de novidades exige autorização explícita', () => {
  const b = { name: 'João', email: 'teste@example.com', slug: 'clarita-limpeza' };
  expect(newsletterInput(b)).toBeNull();
  expect(newsletterInput({ ...b, consent: true })).toEqual({ ...b, honeypot: false });
});
it('rejeita e-mail inválido e indica robôs sem coletar contato', () => {
  expect(newsletterInput({ name: 'João', email: 'inválido', slug: 'loja', consent: true })).toBeNull();
  expect(newsletterInput({ name: 'João', email: 'teste@example.com', slug: 'loja', consent: true, website: 'bot' })?.honeypot).toBe(true);
});
it('limita novos cadastros a cinco por hora e origem', () => expect(NEWSLETTER_HOURLY_LIMIT).toBe(5));