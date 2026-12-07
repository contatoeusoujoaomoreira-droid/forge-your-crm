import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { validateOrderFiscal, type OrderFiscal } from '../../../../supabase/functions/_shared/fiscalFields';
import { toast } from 'sonner';
export default function OrderFiscalFields({order,onSave}:{order:OrderFiscal;onSave:(patch:OrderFiscal)=>void}) {
 const [values,setValues]=useState<OrderFiscal>({fiscal_access_key:order.fiscal_access_key||null,fiscal_qr_url:order.fiscal_qr_url||null,fiscal_number:order.fiscal_number||null,fiscal_series:order.fiscal_series||null,fiscal_protocol:order.fiscal_protocol||null});
 const save=()=>{const error=validateOrderFiscal(values);if(error)return toast.error(error);onSave(values);};
 return <details className="border-t border-border pt-3"><summary className="cursor-pointer text-sm font-medium">Dados fiscais do pedido</summary><div className="grid grid-cols-2 gap-3 mt-3">
  {([['fiscal_access_key','Chave de acesso',44],['fiscal_number','Número fiscal',9],['fiscal_series','Série',3],['fiscal_protocol','Protocolo',15]] as const).map(([key,label,length])=><div key={key} className={key==='fiscal_access_key'?'col-span-2':''}><Label htmlFor={key}>{label}</Label><Input id={key} inputMode="numeric" maxLength={length} value={values[key]||''} onChange={e=>setValues({...values,[key]:e.target.value.replace(/\D/g,'')||null})}/></div>)}
  <div className="col-span-2"><Label htmlFor="fiscal_qr_url">Endereço oficial do QR Code da Fazenda</Label><Input id="fiscal_qr_url" type="url" maxLength={4096} value={values.fiscal_qr_url||''} onChange={e=>setValues({...values,fiscal_qr_url:e.target.value.trim()||null})}/></div>
  <p className="col-span-2 text-xs text-muted-foreground">Registrar esses dados não emite nem autoriza uma nota fiscal.</p><Button className="col-span-2" variant="outline" onClick={save}>Salvar dados fiscais</Button>
 </div></details>;
}