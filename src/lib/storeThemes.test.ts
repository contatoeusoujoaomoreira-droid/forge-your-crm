import { describe, it, expect } from 'vitest';
import { STORE_THEMES, STORE_SEGMENTS, applyStoreTheme, appearanceSnapshot, restoreAppearance, updateStoreConfig } from './storeThemes';

const original = {id:'store-1',store_name:'Minha Empresa',slug:'empresa',whatsapp:'5511999998888',is_published:true,
  primary_color:'#123456',store_theme:'custom',store_bg_color:'#eeeeee',logo_url:'uploaded-logo',banner_url:'uploaded-banner',
  infinitepay_enabled:true,custom_domain:'empresa.example',delivery_fee:12,
  storefront_config:{layout:'grid',catalog_title:'Catálogo próprio',about:'Minha história',mobile_banner:'uploaded-mobile',tracking:{enabled:true},shipping:{pickup:true},notifications:{paid:{enabled:true}}}};

describe('temas de loja',()=>{
  it('trocar tema preserva identidade, imagens enviadas e conteúdo da empresa',()=>{
    const next=applyStoreTheme(original,STORE_THEMES[0]);
    expect(next.store_name).toBe('Minha Empresa');expect(next.slug).toBe('empresa');
    expect(next.logo_url).toBe('uploaded-logo');expect(next.banner_url).toBe('uploaded-banner');
    expect(next.storefront_config.mobile_banner).toBe('uploaded-mobile');expect(next.storefront_config.about).toBe('Minha história');
  });
  it('tema muda apenas aparência sem modificar pagamento, entrega, anúncios e notificações',()=>{
    const next=applyStoreTheme(original,STORE_THEMES[0]);
    expect(next.infinitepay_enabled).toBe(true);expect(next.delivery_fee).toBe(12);expect(next.custom_domain).toBe('empresa.example');
    expect(next.storefront_config.shipping).toEqual({pickup:true});expect(next.storefront_config.tracking).toEqual({enabled:true});
    expect(next.storefront_config.notifications).toEqual({paid:{enabled:true}});
  });
  it('aparência continua personalizável após escolher um tema',()=>{
    const themed=applyStoreTheme(original,STORE_THEMES[0]);
    const customized=updateStoreConfig(updateStoreConfig(themed,'header_layout','minimal'),'mobile_columns','3');
    expect(customized.storefront_config.theme_id).toBe('volume');expect(customized.storefront_config.header_layout).toBe('minimal');
    expect(customized.storefront_config.mobile_columns).toBe('3');expect(original.primary_color).toBe('#123456');
  });
  it('desfazer restaura aparência e mantém alterações posteriores de conteúdo',()=>{
    const snapshot=appearanceSnapshot(original);
    const next=applyStoreTheme(original,STORE_THEMES[0]);
    const restored=restoreAppearance({...next,storefront_config:{...next.storefront_config,about:'Nova história'}},snapshot);
    expect(restored.primary_color).toBe('#123456');expect(restored.store_theme).toBe('custom');
    expect(restored.storefront_config.catalog_title).toBe('Catálogo próprio');expect(restored.storefront_config.about).toBe('Nova história');
  });
  it('todos os segmentos possuem tema disponível e identificadores únicos',()=>{
    expect(STORE_SEGMENTS.filter(([id])=>!STORE_THEMES.some(t=>t.segments.includes(id)))).toEqual([]);
    expect(new Set(STORE_THEMES.map(t=>t.id)).size).toBe(STORE_THEMES.length);
  });
});