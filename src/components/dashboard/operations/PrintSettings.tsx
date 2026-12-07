import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Printer } from 'lucide-react';
import { readPrintPreferences, savePrintPreferences } from '@/lib/printPreferences';
import { printReceipt } from '@/lib/store';
export default function PrintSettings() {
 const {user}=useAuth();const [value,setValue]=useState(()=>readPrintPreferences(user?.id));
 const set=(patch:Partial<typeof value>)=>{const next={...value,...patch};setValue(next);if(user)savePrintPreferences(user.id,next);};
 return <section className="max-w-3xl space-y-6"><h2 className="text-2xl font-bold">Impressoras e layouts</h2>
  <div className="space-y-3"><Label>Largura da bobina</Label><div className="flex gap-2">{(['80','58'] as const).map(p=><Button key={p} variant={value.paper===p?'default':'outline'} onClick={()=>set({paper:p})}><Printer className="h-4 w-4 mr-2"/>{p} mm</Button>)}</div></div>
  <div><Label htmlFor="print-layout">Layout dos novos pedidos</Label><select id="print-layout" className="h-10 w-full border border-input rounded-md bg-background px-3 mt-1" value={value.kind} onChange={e=>set({kind:e.target.value==='receipt'?'receipt':'packing'})}><option value="packing">Romaneio de separação — não fiscal</option><option value="receipt">Comprovante de venda — não fiscal</option></select></div>
  <div className="space-y-4 border-y border-border py-4"><Label className="flex justify-between gap-3 items-center">Imprimir ao finalizar no PDV<Switch checked={value.autoPos} onCheckedChange={v=>set({autoPos:v})}/></Label><Label className="flex justify-between gap-3 items-center">Imprimir novos pedidos com o painel aberto<Switch checked={value.autoOrders} onCheckedChange={v=>set({autoOrders:v})}/></Label></div>
  <Button variant="outline" onClick={()=>printReceipt({order_no:'TESTE',customer_name:'Teste de impressão',items:[{name:'Produto de teste',qty:1,unit_price:10}],subtotal:10,total:10,delivery_fee:0},'Omni Vendas',value.paper,false,{kind:value.kind})}><Printer className="h-4 w-4 mr-2"/>Imprimir teste</Button>
  <p className="text-sm text-muted-foreground">Sem modo quiosque, o navegador abre a confirmação de impressão. A impressão silenciosa exige Chrome configurado com --kiosk-printing e uma impressora padrão.</p>
 </section>;
}