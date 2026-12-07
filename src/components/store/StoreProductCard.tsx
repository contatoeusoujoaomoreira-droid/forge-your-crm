import { Package, Plus, Minus, MessageCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeCatalogClasses } from '@/lib/storeThemes';
import { productWhatsAppUrl } from '@/lib/storeWhatsApp';
import { useState } from 'react';
import { hasProductVariations } from '@/lib/productOptions';
import { ProductBadges, ProductPrice } from './StoreProductHighlights';

export default function StoreProductCard({product:p,config,qty,onQuantity,onView,whatsapp,preview=false,paymentsEnabled=false}:{product:any;config:any;qty:number;onQuantity:(n:number)=>void;onView:()=>void;whatsapp?:string;preview?:boolean;paymentsEnabled?:boolean}) {
  const cls=storeCatalogClasses(config);
  const [amount,setAmount]=useState(1);
  const whatsappUrl=productWhatsAppUrl(whatsapp,p.name,amount);
  const stock=Number(p.stock_qty||0), variations=hasProductVariations(p);
  const brl=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  return <article className={`store-product-card rounded-md border border-border overflow-hidden bg-card h-full min-w-0 ${cls.card}`}>
    <div className={`relative shrink-0 ${cls.img}`}><Button variant="ghost" className="bg-background rounded-none p-0 flex items-center justify-center w-full h-full" aria-label={`Ver ${p.name}`} onClick={onView}>
      {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-contain p-3" loading="lazy" /> : <Package className="h-10 w-10 text-muted-foreground" />}
    </Button><div className="absolute top-2 left-2 right-2 pointer-events-none"><ProductBadges product={p} config={config}/></div></div>
    <div className={`flex-1 flex flex-col gap-2 min-w-0 ${config?.layout==='compact'?'p-2':'p-3'}`}>
      <Button variant="link" onClick={onView} className="p-0 h-auto text-left text-foreground block whitespace-normal hover:no-underline"><h3 className="text-sm font-semibold leading-snug line-clamp-3 min-h-[3.75rem]">{p.name}</h3></Button>
      {config?.layout==='list' && p.sku && <p className="text-xs text-muted-foreground break-all">SKU {p.sku}</p>}
      {p.price!=null && <ProductPrice product={p} config={config} paymentsEnabled={paymentsEnabled} />}
      {p.wholesale_price!=null && <p className="text-xs">{brl(Number(p.wholesale_price))} a partir de {p.wholesale_min_qty??1}</p>}
      {Number(p.stock_qty)<=0 && <p className="text-xs text-muted-foreground">Esgotado</p>}
      <div className="mt-auto pt-2 space-y-2"><div className="store-card-buy-row flex gap-1.5">{!variations&&<div className="flex h-10 items-center justify-between border border-border rounded-md min-w-0 w-[68px] shrink-0">
          <Button size="icon" variant="ghost" className="h-9 w-5 shrink-0" aria-label={`Diminuir ${p.name}`} disabled={amount<=1} onClick={()=>setAmount(n=>Math.max(1,n-1))}><Minus className="h-3 w-3" /></Button>
          <input aria-label={`Quantidade de ${p.name}`} inputMode="numeric" className="w-5 min-w-0 text-center bg-transparent text-sm font-semibold" value={amount} onChange={e=>setAmount(Math.max(1,Math.min(Number(e.target.value.replace(/\D/g,''))||1,Math.max(1,stock-qty))))} />
          <Button size="icon" variant="ghost" className="h-9 w-5 shrink-0" aria-label={`Aumentar ${p.name}`} disabled={amount+qty>=stock} onClick={()=>setAmount(n=>Math.min(stock-qty,n+1))}><Plus className="h-3 w-3" /></Button>
        </div>}<Button size="sm" className="store-buy-button flex-1 min-w-0 px-1 h-10 text-xs whitespace-normal gap-1" disabled={stock<=qty} onClick={()=>variations?onView():onQuantity(Math.min(stock,qty+amount))}>{variations?'Ver opções':'Comprar'}</Button></div>
        {qty>0&&<p className="text-xs font-medium text-primary">{qty} na cesta</p>}
        {whatsappUrl && <Button variant="outline" size="sm" className="store-whatsapp-button w-full px-1 text-xs h-auto min-h-10 py-2 whitespace-normal gap-1" asChild><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={preview ? e=>e.preventDefault() : undefined}><MessageCircle className="h-4 w-4 shrink-0" />Comprar no WhatsApp</a></Button>}
      </div>
    </div>
  </article>;
}