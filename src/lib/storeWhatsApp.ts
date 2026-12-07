/** Each purchase link belongs to the merchant, never to the platform. */
export function productWhatsAppUrl(phone: string | null | undefined, productName: string, quantity = 1): string | null {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  const qty = Number.isFinite(quantity) ? Math.max(1, Math.floor(quantity)) : 1;
  const message = `Olá! Quero comprar: ${productName}\nQuantidade: ${qty}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
