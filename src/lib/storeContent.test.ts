import { describe, it, expect } from 'vitest';
import { storeBanners, showStoreName } from './storeContent';
import { storeThemeStyle } from './storeAppearance';
import { applyStoreTheme, STORE_THEMES, updateStoreConfig } from './storeThemes';

describe('configuração de conteúdo da loja',()=>{
  it('ocultar nome mantém identificação textual quando não há logo',()=>{
    expect(showStoreName({storefront_config:{show_store_name:false}})).toBe(true);
    expect(showStoreName({logo_url:'logo-enviada',storefront_config:{show_store_name:false}})).toBe(false);
  });
  it('aceita somente cores hexadecimais completas nos tokens de aparência',()=>{
    const appearance=storeThemeStyle({storefront_config:{brand_text:'#ff0000',footer_bg:'url(unsafe)',footer_text:'#fff'}});
    expect(appearance.style).toHaveProperty('--store-brand-text','0 100% 50%');
    expect(appearance.style).not.toHaveProperty('--store-footer-bg');
    expect(appearance.style).not.toHaveProperty('--store-footer-text');
  });
  it('ordena banner principal antes dos banners adicionais e ignora valores inválidos',()=>{
    expect(storeBanners({banner_url:'principal',storefront_config:{banners:['segundo',null,42,'','terceiro']}})).toEqual(['principal','segundo','terceiro']);
  });
  it('troca de tema preserva conteúdo, visibilidade, cores personalizadas e regras comerciais',()=>{
    const store={delivery_fee:12,infinitepay_enabled:true,storefront_config:{show_store_name:false,show_footer:false,brand_text:'#ff0000',legal_name:'Empresa',returns_policy:'Troca em sete dias',banners:['banner-enviado'],shipping:{pickup:true}}};
    const result=applyStoreTheme(store,STORE_THEMES[0]);
    for(const [key,value] of Object.entries(store.storefront_config))expect(result.storefront_config[key]).toEqual(value);
    expect(result.delivery_fee).toBe(12);expect(result.infinitepay_enabled).toBe(true);
  });
  it('alterações de rodapé não modificam checkout nem outras configurações',()=>{
    const store={whatsapp:'5511999998888',infinitepay_enabled:true,storefront_config:{shipping:{pickup:true},notifications:{paid:{enabled:true}}}};
    const changed=updateStoreConfig(store,'footer_payment',false);
    expect(changed.whatsapp).toBe('5511999998888');expect(changed.infinitepay_enabled).toBe(true);
    expect(changed.storefront_config.shipping).toEqual({pickup:true});expect(changed.storefront_config.notifications).toEqual({paid:{enabled:true}});
    expect(changed.storefront_config.footer_payment).toBe(false);
  });
});