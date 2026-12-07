import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
export default function FiscalSettings({config,onConfig}:{config:any;onConfig:(key:string,value:any)=>void}) {
  const fiscal=config?.fiscal||{};
  const set=(key:string,value:string)=>onConfig('fiscal',{...fiscal,[key]:value});
  return <section className="space-y-5 py-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">Parâmetros fiscais</h3><Badge variant="secondary">Emissão não conectada</Badge></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <div><Label htmlFor="tax-regime">Regime tributário</Label><select id="tax-regime" value={fiscal.regime||'simples'} onChange={e=>set('regime',e.target.value)} className="h-10 w-full border border-input rounded-md px-3 bg-background text-sm"><option value="simples">Simples Nacional</option><option value="mei">MEI</option><option value="normal">Regime normal</option></select></div>
      <div><Label htmlFor="fiscal-environment">Ambiente</Label><select id="fiscal-environment" value={fiscal.environment||'homologacao'} onChange={e=>set('environment',e.target.value)} className="h-10 w-full border border-input rounded-md px-3 bg-background text-sm"><option value="homologacao">Homologação</option><option value="producao">Produção</option></select></div>
      <div><Label htmlFor="fiscal-series">Série NFC-e</Label><Input id="fiscal-series" inputMode="numeric" maxLength={3} value={fiscal.series||''} onChange={e=>set('series',e.target.value.replace(/\D/g,''))}/></div>
      <div><Label htmlFor="fiscal-next">Próximo número</Label><Input id="fiscal-next" inputMode="numeric" maxLength={9} value={fiscal.next_number||''} onChange={e=>set('next_number',e.target.value.replace(/\D/g,''))}/></div>
    </div>
    <p className="text-sm text-muted-foreground border-t border-border pt-4">O comprovante de venda não é uma nota fiscal. A emissão oficial depende de serviço fiscal, certificado A1 e autorização da SEFAZ.</p>
  </section>;
}