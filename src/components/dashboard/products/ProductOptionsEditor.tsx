import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Checkbox} from '@/components/ui/checkbox';
import {Switch} from '@/components/ui/switch';
import {hasProductVariations} from '@/lib/productOptions';
import {Plus,Trash2} from 'lucide-react';

export default function ProductOptionsEditor({value,products,id,onChange}:{value:any;products:any[];id?:string;onChange:(v:any)=>void}) {
  const m=value||{};
  const rows=Object.entries(m.attributes||{});
  const variants=hasProductVariations({metadata:m});
  const changeRow=(i:number,key:string,v:string)=>onChange({...m,attributes:Object.fromEntries(rows.map((r,j)=>j===i?[key,v]:r))});
  const addAttribute=(key:string)=>onChange({...m,attributes:{...m.attributes,[key]:m.attributes?.[key]||''}});
  return <div className="col-span-2 border-t border-border pt-4 space-y-4 min-w-0">
    <h3 className="font-semibold">Ficha técnica</h3>
    <Label className="flex gap-2 items-center"><Checkbox checked={!!m.is_kit} onCheckedChange={v=>onChange({...m,is_kit:!!v})}/>Kit pronto (estoque próprio)</Label>
    {m.is_kit&&<div><Label>Conteúdo do kit</Label><Input value={m.kit_contents||''} onChange={e=>onChange({...m,kit_contents:e.target.value})}/></div>}
    <div className="flex items-center justify-between gap-3"><Label htmlFor="product-variations">Produto com variações</Label><Switch id="product-variations" checked={variants} onCheckedChange={enabled=>onChange({...m,has_variations:enabled,...(enabled&&!m.variant_group?{variant_group:id||crypto.randomUUID()}:{})})}/></div>
    {variants&&<div className="space-y-3 border-t border-border pt-3">
      <div><Label htmlFor="variant-group">Grupo de variações</Label><Input id="variant-group" placeholder="Ex.: detergente-neutro" value={m.variant_group||''} onChange={e=>onChange({...m,variant_group:e.target.value})}/></div>
      <div className="flex flex-wrap gap-2">{['Tamanho','Volume','Fragrância','Sabor','Cor'].map(key=><Button key={key} type="button" variant="outline" size="sm" onClick={()=>addAttribute(key)}><Plus className="h-3 w-3 mr-1"/>{key}</Button>)}</div>
    </div>}
    {(variants||rows.length>0)&&rows.map(([k,v],i)=><div key={i} className="flex gap-2 min-w-0"><Input className="min-w-0" aria-label="Nome do atributo" value={k} onChange={e=>changeRow(i,e.target.value,String(v))}/><Input className="min-w-0" aria-label={`Valor de ${k}`} placeholder={k==='Volume'?'500ml, 1L ou 5L':k==='Tamanho'?'P, M ou G':'Valor desta variação'} value={String(v)} onChange={e=>changeRow(i,k,e.target.value)}/><Button type="button" variant="ghost" size="icon" aria-label="Remover atributo" onClick={()=>onChange({...m,attributes:Object.fromEntries(rows.filter((_,j)=>j!==i))})}><Trash2 className="h-4 w-4"/></Button></div>)}
    <Button type="button" variant="outline" size="sm" onClick={()=>addAttribute(`Característica ${rows.length+1}`)}><Plus className="h-4 w-4 mr-1"/>Adicionar característica</Button>
    <details><summary className="cursor-pointer text-sm font-semibold">Destaques, oferta e parcelamento</summary><div className="grid sm:grid-cols-2 gap-3 mt-3">{[['is_new','Novidade'],['is_featured','Destaque']].map(([k,l])=><Label key={k} className="flex items-center gap-2"><Checkbox checked={!!m[k]} onCheckedChange={v=>onChange({...m,[k]:!!v})}/>{l}</Label>)}<div><Label htmlFor="compare-at-price">Preço anterior (R$)</Label><Input id="compare-at-price" type="number" min="0" step="0.01" value={m.compare_at_price??''} onChange={e=>onChange({...m,compare_at_price:e.target.value===''?null:Number(e.target.value)})}/></div><div><Label htmlFor="offer-end">Fim da oferta</Label><Input id="offer-end" type="datetime-local" value={m.offer_ends_at?new Date(m.offer_ends_at).toLocaleString('sv-SE').replace(' ','T').slice(0,16):''} onChange={e=>onChange({...m,offer_ends_at:e.target.value?new Date(e.target.value).toISOString():null})}/></div><div><Label htmlFor="installment-count">Quantidade de parcelas</Label><Input id="installment-count" type="number" min="2" max="12" value={m.installment_count??''} onChange={e=>onChange({...m,installment_count:e.target.value===''?null:Number(e.target.value)})}/></div><div><Label htmlFor="installment-value">Valor real de cada parcela (R$)</Label><Input id="installment-value" type="number" min="0" step="0.01" value={m.installment_value??''} onChange={e=>onChange({...m,installment_value:e.target.value===''?null:Number(e.target.value)})}/></div><p className="text-xs text-muted-foreground sm:col-span-2">O preço cobrado continua sendo o preço do catálogo. Cadastre somente ofertas e parcelas realmente disponíveis no seu pagamento.</p></div></details>
    <details><summary className="cursor-pointer text-sm font-semibold">Produtos para compre junto</summary><div className="flex items-center justify-between gap-3 py-3"><Label htmlFor="recommendation-auto">Completar automaticamente com produtos da mesma categoria</Label><Switch id="recommendation-auto" checked={m.recommendation_mode!=='manual'} onCheckedChange={v=>onChange({...m,recommendation_mode:v?'auto':'manual'})}/></div><div className="max-h-48 overflow-auto grid gap-2 mt-3">{products.filter(p=>p.id!==id&&p.item_type!=='service').map(p=><Label key={p.id} className="flex gap-2 items-center"><Checkbox checked={m.related_product_ids?.includes(p.id)||false} onCheckedChange={v=>onChange({...m,related_product_ids:v?[...(m.related_product_ids||[]),p.id]:(m.related_product_ids||[]).filter((x:string)=>x!==p.id)})}/>{p.name}</Label>)}</div></details>
  </div>;
}
