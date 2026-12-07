import { Package, Plus, Minus, MessageCircle, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeCatalogClasses } from '@/lib/storeThemes';
import { productWhatsAppUrl } from '@/lib/storeWhatsApp';

export default function StoreProductCard({product:p,config,qty,onQuantity,onView,whatsapp,preview=false}:{product:any;config:any;qty:number;onQuantity:(n:number)=>void;onView:()=>void;whatsapp?:string;preview?:boolean}) {
  const cls=storeCatalogClasses(config);
  const whatsappUrl=productWhatsAppUrl(whatsapp,p.name,qty || 1);
  const brl=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  return <article className={`rounded-lg border border-border overflow-hidden bg-card ${cls.card}`}>
    <Button variant="ghost" className={`bg-muted rounded-none p-0 flex items-center justify-center shrink-0 h-auto ${cls.img}`} aria-label={`Ver ${p.name}`} onClick={onView}>
      {p.images?.[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-contain p-3" loading="lazy" /> : <Package className="h-10 w-10 text-muted-foreground" />}
    </Button>
    <div className={`flex-1 flex flex-col gap-2 min-w-0 ${config?.layout==='compact'?'p-2':'p-3'}`}>
      <p className="text-sm font-medium leading-tight line-clamp-2">{p.name}</p>
      {config?.layout==='list' && p.sku && <p className="text-xs text-muted-foreground break-all">SKU {p.sku}</p>}
      {p.price!=null && <p className="font-bold break-words">{brl(Number(p.price))}<span className="text-xs font-normal text-muted-foreground"> /{p.unit}</span></p>}
      {p.wholesale_price!=null && <p className="text-xs">{brl(Number(p.wholesale_price))} a partir de {p.wholesale_min_qty??1}</p>}
      {Number(p.stock_qty)<=0 && <p className="text-xs text-muted-foreground">Esgotado</p>}
      <div className="mt-auto pt-1 space-y-2">{qty===0 ? <Button size="sm" className="store-buy-button w-full px-1 h-auto min-h-9 py-2 whitespace-normal gap-1" disabled={Number(p.stock_qty)<=0} onClick={()=>onQuantity(1)}><ShoppingCart className="h-4 w-4 shrink-0" />Comprar na loja</Button> :
        <div className="flex items-center justify-between border border-border rounded-md">
          <Button size="icon" variant="ghost" className="h-8 w-7 shrink-0" aria-label={`Diminuir ${p.name}`} onClick={()=>onQuantity(qty-1)}><Minus className="h-4 w-4" /></Button>
          <input aria-label={`Quantidade de ${p.name}`} className="w-8 min-w-0 text-center bg-transparent text-sm" value={qty} onChange={e=>onQuantity(Number(e.target.value.replace(/\D/g,''))||0)} />
          <Button size="icon" variant="ghost" className="h-8 w-7 shrink-0" aria-label={`Aumentar ${p.name}`} disabled={qty>=Number(p.stock_qty)} onClick={()=>onQuantity(qty+1)}><Plus className="h-4 w-4" /></Button>
        </div>}
        {whatsappUrl && <Button variant="outline" size="sm" className="store-whatsapp-button w-full px-1 h-auto min-h-9 py-2 whitespace-normal gap-1" asChild><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={preview ? e=>e.preventDefault() : undefined}><MessageCircle className="h-4 w-4 shrink-0" />Comprar no WhatsApp</a></Button>}
      </div>
    </div>
  </article>;
}