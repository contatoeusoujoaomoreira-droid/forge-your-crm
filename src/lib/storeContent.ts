export const STORE_COLOR_FIELDS = [
  ['buy_button_bg','Botão Comprar — fundo','--store-buy-bg'],
  ['buy_button_text','Botão Comprar — texto','--store-buy-text'],
  ['buy_button_hover','Botão Comprar — destaque','--store-buy-hover'],
  ['whatsapp_button_bg','Botão WhatsApp — fundo','--store-whatsapp-bg'],
  ['whatsapp_button_text','Botão WhatsApp — texto','--store-whatsapp-text'],
  ['whatsapp_button_hover','Botão WhatsApp — destaque','--store-whatsapp-hover'],
  ['header_bg','Fundo do cabeçalho','--store-header-bg'],
  ['header_text','Texto e ícones do cabeçalho','--store-header-text'],
  ['brand_text','Nome da loja','--store-brand-text'],
  ['announcement_bg','Fundo da faixa de aviso','--store-announcement-bg'],
  ['announcement_text','Texto da faixa de aviso','--store-announcement-text'],
  ['nav_bg','Fundo das categorias','--store-nav-bg'],
  ['nav_text','Texto das categorias','--store-nav-text'],
  ['body_text','Texto geral da loja','--store-body-text'],
  ['footer_bg','Fundo do rodapé','--store-footer-bg'],
  ['footer_text','Texto do rodapé','--store-footer-text'],
] as const;

export const PAYMENT_METHODS = ['Pix','Visa','Mastercard','Elo','Hipercard','Amex','Boleto','Dinheiro'] as const;
export const POLICY_FIELDS = [['delivery_policy','Entrega e prazos'],['returns_policy','Trocas e devoluções'],['privacy_policy','Privacidade'],['terms_policy','Termos de compra']] as const;
export const BENEFIT_ICONS = ['truck','package','support','card','check'] as const;

export function showStoreName(store:any) {
  return store.storefront_config?.show_store_name !== false || !store.logo_url;
}
export function storeBanners(store:any):string[] {
  return [store.banner_url,...(Array.isArray(store.storefront_config?.banners) ? store.storefront_config.banners : [])].filter((v):v is string=>typeof v==='string' && !!v);
}