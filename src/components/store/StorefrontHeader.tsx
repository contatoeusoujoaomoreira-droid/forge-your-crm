import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ShoppingCart, MessageCircle, Truck, ChevronLeft, ChevronRight, Package, ShieldCheck } from 'lucide-react';
import { showStoreName, storeBanners } from '@/lib/storeContent';
import {safeStoreLink} from '@/lib/storeSections';
export default function StorefrontHeader({store,q,onSearch,categories,category,onCategory,count,onCart,onTrack}:{store:any;q:string;onSearch:(v:string)=>void;categories:string[];category:string;onCategory:(v:string)=>void;count:number;onCart:()=>void;onTrack:()=>void}) {
  const config=store.storefront_config || {};
  const banners=storeBanners(store);
  const [slide,setSlide]=useState(0);
  useEffect(()=>{
    if(config.banner_autoplay===false||banners.length<2||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timer=window.setInterval(()=>setSlide(s=>(s+1)%banners.length),6000);
    return ()=>window.clearInterval(timer);
  },[banners.length,config.banner_autoplay]);
  const selected=banners[slide % Math.max(1,banners.length)];
  const centered=config.header_layout==='centered';
  const minimal=config.header_layout==='minimal';
  return <>
    {config.show_announcement!==false&&<div className="store-announcement border-b border-border"><div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs"><span className="break-words min-w-0">{config.announcement ?? store.welcome_text ?? store.store_name}</span>{config.show_header_tracking!==false&&<Button variant="link" size="sm" className="h-auto p-0 text-inherit whitespace-normal" onClick={onTrack}><Truck className="h-3 w-3 mr-1" />Acompanhar minha compra</Button>}</div></div>}
    <header className="store-header border-b border-border"><div className={`max-w-7xl mx-auto px-4 py-5 grid items-center gap-4 ${centered?'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[1fr_1fr_1fr]':'grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(180px,1fr)_minmax(240px,2fr)_auto]'}`}>
      <div className={`flex items-center gap-3 min-w-0 ${centered?'md:col-start-2 md:row-start-1 md:justify-center':''}`}>{store.logo_url && <img src={store.logo_url} alt={store.store_name} className="w-14 h-14 md:w-16 md:h-16 object-contain shrink-0" />}{showStoreName(store)&&<h1 className="store-brand text-xl md:text-2xl font-bold break-words min-w-0">{store.store_name}</h1>}</div>
      <div className={`relative col-span-2 row-start-2 md:row-start-1 md:col-span-1 ${centered?'md:col-start-1':''}`}><Search className="absolute left-4 top-3.5 h-5 w-5 text-primary" /><Input className="h-12 pl-12" aria-label="Buscar produtos" placeholder={config.search_placeholder||'O que você procura hoje?'} value={q} onChange={e=>onSearch(e.target.value)} /></div>
      <div className="flex items-center gap-1 justify-end md:col-start-3 md:row-start-1">{config.show_header_whatsapp!==false&&<Button variant="ghost" size="icon" className="text-inherit" asChild><a title="Atendimento pelo WhatsApp" href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle className="h-6 w-6" /></a></Button>}<Button variant="outline" className="gap-2" aria-label={`Meu carrinho (${count})`} onClick={onCart}><ShoppingCart className="h-5 w-5" /><span className="hidden lg:inline">Meu carrinho</span><span>{count}</span></Button></div>
    </div>{config.show_navigation!==false&&<nav aria-label="Categorias da loja" className={minimal?'store-navigation-minimal':'store-navigation'}><div className={`max-w-7xl mx-auto px-4 flex overflow-x-auto gap-1 py-1 ${centered?'md:justify-center':''}`}>{['',...categories].map(c=><Button key={c} variant="ghost" onClick={()=>onCategory(c)} className={`shrink-0 text-inherit hover:text-inherit hover:bg-background/20 ${category===c?'underline underline-offset-4':''}`}>{c || 'Todos os itens'}</Button>)}</div></nav>}</header>
    {!q && !category && <>
      {config.show_banner!==false && selected && <section className={`${config.banner_width==='full'?'':'max-w-7xl mx-auto px-4'} pt-5 relative`}><a href={safeStoreLink(config.banner_links?.[selected])}><picture>{config.mobile_banner && <source media="(max-width: 640px)" srcSet={config.mobile_banner} />}<img src={selected} alt={`Destaques de ${store.store_name}`} className="w-full aspect-[96/37] max-sm:aspect-[5/4] object-contain" /></picture></a>{banners.length>1 && <div className="flex justify-center gap-3 py-2"><Button variant="outline" size="icon" aria-label="Banner anterior" onClick={()=>setSlide(s=>(s+banners.length-1)%banners.length)}><ChevronLeft className="h-4 w-4" /></Button><span className="text-xs self-center">{slide % banners.length+1} / {banners.length}</span><Button variant="outline" size="icon" aria-label="Próximo banner" onClick={()=>setSlide(s=>(s+1)%banners.length)}><ChevronRight className="h-4 w-4" /></Button></div>}</section>}
      {config.show_benefits!==false && <div className="max-w-7xl mx-auto px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-border">
        {[[Truck,config.delivery_text || 'Entrega ou retirada'],[ShieldCheck,store.infinitepay_enabled?'Pix e cartão • InfinitePay':'Pedido pelo WhatsApp'],[Package,config.service_text || 'Produtos selecionados'],[MessageCircle,config.support_text || 'Atendimento pelo WhatsApp']].map(([Icon,text],i)=>{const b=config.benefits?.[i]||{};if(b.enabled===false)return null;const icons:Record<string,typeof Truck>={truck:Truck,package:Package,support:MessageCircle,card:ShieldCheck,check:ShieldCheck};const I=icons[b.icon]||Icon as typeof Truck;return <div key={i} className="flex items-center gap-3 min-w-0"><I className="h-7 w-7 shrink-0 text-primary" /><div className="min-w-0"><p className="text-xs font-medium break-words">{b.title||String(text)}</p>{b.subtitle&&<p className="text-xs text-muted-foreground break-words mt-1">{b.subtitle}</p>}</div></div>;})}
      </div>}
      {config.show_categories!==false && categories.length>0 && <section className="max-w-7xl mx-auto px-4 pt-6"><h2 className="font-semibold mb-3">{config.categories_title||'Navegue por categorias'}</h2><div className="flex gap-2 overflow-x-auto pb-2">{categories.map(c=><Button key={c} variant="outline" className="shrink-0 gap-2" onClick={()=>onCategory(c)}><Package className="h-4 w-4" />{c}</Button>)}</div></section>}
    </>}
  </>;
}
