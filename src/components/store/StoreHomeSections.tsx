import { Button } from '@/components/ui/button';
import { Package, ArrowRight } from 'lucide-react';
import StoreProductCard from './StoreProductCard';
import { homeSections, sectionProducts, campaignActive, safeStoreLink } from '@/lib/storeSections';
import { storeCatalogClasses } from '@/lib/storeThemes';
export default function StoreHomeSections({store,products,cart,onQuantity,onView,onCategory,preview=false}:{store:any;products:any[];cart:Record<string,number>;onQuantity:(id:string,n:number)=>void;onView:(p:any)=>void;onCategory:(c:string)=>void;preview?:boolean}) {
 return <>{homeSections(store.storefront_config).filter(s=>s.enabled).map(s=>{
 const items=sectionProducts(s,products);const banners=(s.banners||[]).filter(b=>b.image&&campaignActive(b));
 if(s.type==='banners'&&!banners.length)return null;
 const brands=Array.from(new Set(products.map(p=>p.brand).filter(Boolean))) as string[];if(s.type==='brands'&&!brands.length)return null;
 return <section key={s.id} className="max-w-7xl mx-auto px-4 py-7 border-b border-border/50">
 <div className="flex items-center justify-between gap-3 mb-4"><h2 className="text-xl font-bold break-words">{s.title}</h2>{s.category&&<Button variant="link" onClick={()=>onCategory(s.category||'')}>Ver todos<ArrowRight className="h-4 w-4 ml-1"/></Button>}</div>
 {s.type==='brands'?<div className="flex flex-wrap gap-x-8 gap-y-4">{brands.map(b=><span key={b} className="text-lg font-semibold text-muted-foreground">{b}</span>)}</div>:s.type==='banners'?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{banners.map((b,i)=>{const image=<><img src={b.image} alt={b.title} className="w-full aspect-[2/1] object-cover"/><span className="block py-2 font-semibold">{b.title}</span></>;const link=safeStoreLink(b.href);return b.category?<Button key={i} variant="ghost" className="h-auto p-0 block text-left whitespace-normal" onClick={()=>onCategory(b.category||'')}>{image}</Button>:link?<a key={i} href={link} onClick={preview?e=>e.preventDefault():undefined} className="block">{image}</a>:<div key={i}>{image}</div>;})}</div>:<div className={s.presentation==='rail'?'flex gap-4 overflow-x-auto pb-3':`grid ${storeCatalogClasses(store.storefront_config).main}`}>
 {items.map((p,i)=><div key={p.id} className={s.presentation==='rail'?'w-52 shrink-0':s.presentation==='editorial'&&i===0?'col-span-2 row-span-2':''}><StoreProductCard product={p} config={store.storefront_config} whatsapp={store.whatsapp} paymentsEnabled={!!store.infinitepay_enabled} preview={preview} qty={cart[p.id]||0} onQuantity={n=>onQuantity(p.id,n)} onView={()=>onView(p)}/></div>)}{!items.length&&<p className="text-sm text-muted-foreground flex gap-2"><Package className="h-4 w-4"/>Nenhum produto nesta seleção.</p>}</div>}
 </section>;
 })}</>;
}
