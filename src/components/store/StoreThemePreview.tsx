import StorefrontFooter from "@/components/store/StorefrontFooter";
import StoreHomeSections from './StoreHomeSections';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Monitor, Smartphone, Tablet, Package, MessageCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeThemeStyle } from '@/lib/storeAppearance';
import { storeCatalogClasses } from '@/lib/storeThemes';
import StorefrontHeader from './StorefrontHeader';
import StoreProductCard from './StoreProductCard';
import { productWhatsAppUrl } from '@/lib/storeWhatsApp';

const DEVICES = [
  {id:'mobile',label:'Celular',icon:Smartphone,width:375,height:700},
  {id:'tablet',label:'Tablet',icon:Tablet,width:768,height:900},
  {id:'desktop',label:'Computador',icon:Monitor,width:1280,height:800},
] as const;

function PreviewContent({store,products}:{store:any;products:any[]}) {
  const [q,setQ]=useState('');
  const [cat,setCat]=useState('');
  const [cart,setCart]=useState<Record<string,number>>({});
  const [detail,setDetail]=useState<any>(null);
  const [basket,setBasket]=useState(false);
  const appearance=storeThemeStyle(store);
  const categories=Array.from(new Set(products.flatMap(p=>p.category?[String(p.category).split(' / ')[0],String(p.category)]:[])));
  const shown=products.filter(p=>(!cat||p.category===cat||String(p.category).startsWith(cat+' / '))&&(!q||`${p.name} ${p.sku||''}`.toLowerCase().includes(q.toLowerCase())));
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  return <div className={`min-h-screen bg-background text-foreground ${appearance.className}`} style={appearance.style as React.CSSProperties}>
    <StorefrontHeader store={store} q={q} onSearch={setQ} categories={categories} category={cat} onCategory={setCat} count={count} onCart={()=>setBasket(v=>!v)} onTrack={()=>setBasket(false)} />
    {basket && <section className="max-w-7xl mx-auto p-4 border-b border-border"><h2 className="font-bold">Sua cesta · demonstração</h2>{products.filter(p=>cart[p.id]>0).map(p=><p key={p.id} className="text-sm">{cart[p.id]} × {p.name}</p>)}{!count&&<p>Carrinho vazio</p>}</section>}
    {detail && <section className="max-w-7xl mx-auto p-4 border-b border-border"><h2 className="font-bold">{detail.name}</h2><p>{detail.description}</p><div className="flex flex-wrap gap-2 py-3"><Button className="store-buy-button" disabled={Number(detail.stock_qty)<=0} onClick={()=>{setCart(c=>({...c,[detail.id]:Math.max(1,c[detail.id]||0)}));setDetail(null);setBasket(true);}}><ShoppingCart className="h-4 w-4 mr-1" />Comprar na loja</Button>{productWhatsAppUrl(store.whatsapp,detail.name)&&<Button className="store-whatsapp-button" variant="outline" asChild><a href={productWhatsAppUrl(store.whatsapp,detail.name)||undefined} onClick={e=>e.preventDefault()}><MessageCircle className="h-4 w-4 mr-1" />Comprar no WhatsApp</a></Button>}</div><Button variant="outline" onClick={()=>setDetail(null)}>Fechar produto</Button></section>}
    {!q&&!cat&&<StoreHomeSections preview store={store} products={products} cart={cart} onView={setDetail} onCategory={setCat} onQuantity={(id,n)=>setCart(c=>({...c,[id]:Math.max(0,Math.min(n,Number(products.find(p=>p.id===id)?.stock_qty||0)))}))}/>}
    <h2 className="max-w-7xl mx-auto px-4 pt-6 text-xl font-bold">{cat||store.storefront_config?.catalog_title||'Produtos'}</h2>
    <main className={`max-w-7xl mx-auto px-4 py-5 grid ${storeCatalogClasses(store.storefront_config).main}`}>
      {shown.map(p=><StoreProductCard key={p.id} product={p} config={store.storefront_config} whatsapp={store.whatsapp} preview qty={cart[p.id]||0} onView={()=>setDetail(p)} onQuantity={n=>setCart(c=>({...c,[p.id]:Math.max(0,Math.min(n,Number(p.stock_qty||0)))}))} />)}
      {!shown.length&&<div className="col-span-full py-12 text-center text-muted-foreground"><Package className="h-8 w-8 mx-auto mb-2" /><p>{products.length?'Nenhum produto encontrado':'Nenhum produto disponível para demonstração'}</p></div>}
    </main>
<StorefrontFooter store={store} onTrack={()=>setBasket(false)} />
  </div>;
}

export default function StoreThemePreview({store,products}:{store:any;products:any[]}) {
  const [device,setDevice]=useState<string>('mobile');
  const [target,setTarget]=useState<HTMLElement|null>(null);
  const [width,setWidth]=useState(375);
  const container=useRef<HTMLDivElement>(null);
  const d=DEVICES.find(x=>x.id===device)||DEVICES[0];
  useEffect(()=>{
    const element=container.current;
    if(!element)return;
    const observer=new ResizeObserver(entries=>setWidth(entries[0]?.contentRect.width||375));
    observer.observe(element);return ()=>observer.disconnect();
  },[]);
  const scale=Math.min(1,width/d.width);
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2">{DEVICES.map(x=><Button key={x.id} type="button" size="sm" variant={x.id===device?'default':'outline'} onClick={()=>setDevice(x.id)}><x.icon className="h-4 w-4 mr-1" />{x.label}</Button>)}</div>
    <div ref={container} className="w-full overflow-hidden border border-border rounded-md bg-muted" style={{height:d.height*scale}}>
      <iframe title={`Demonstração no ${d.label}`} sandbox="allow-same-origin" srcDoc="<!doctype html><html lang='pt-BR'><head><meta name='viewport' content='width=device-width, initial-scale=1'></head><body><div id='preview'></div></body></html>"
        className="border-0 origin-top-left" style={{width:d.width,height:d.height,transform:`scale(${scale})`}}
        onLoad={event=>{
          const doc=event.currentTarget.contentDocument;if(!doc)return;
          document.querySelectorAll('style,link[rel="stylesheet"]').forEach(node=>doc.head.appendChild(node.cloneNode(true)));
          setTarget(doc.getElementById('preview'));
        }} />
    </div>
    {target&&createPortal(<PreviewContent store={store} products={products} />,target)}
  </div>;
}