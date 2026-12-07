import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2 } from 'lucide-react';

export default function StoreShippingSettings({ config, setConfig }: { config: any; setConfig: (key: string, value: any) => void }) {
  const ship = config?.shipping || {};
  const zones: { name: string; fee: number }[] = ship.zones || [];
  const set = (patch: any) => setConfig('shipping', { ...ship, ...patch });
  return <section className="space-y-3 border-t border-border pt-4">
    <h3 className="font-semibold">Entrega e retirada</h3>
    <div className="flex items-center justify-between gap-3"><Label htmlFor="allow-pickup">Permitir retirar na loja (sem frete)</Label><Switch id="allow-pickup" checked={!!ship.pickup} onCheckedChange={pickup => set({ pickup })} /></div>
    <div className="flex items-center justify-between gap-3"><Label htmlFor="preferred-delivery">Solicitar data e horário preferidos para entrega</Label><Switch id="preferred-delivery" checked={ship.preferred_time !== false} onCheckedChange={preferred_time => set({ preferred_time })} /></div>
    <div><Label htmlFor="free-shipping">Frete grátis acima de (R$) — 0 desliga</Label><Input id="free-shipping" type="number" min={0} value={ship.free_above ?? 0} onChange={e => set({ free_above: Math.max(0, Number(e.target.value) || 0) })} /></div>
    <Label>Regiões de entrega</Label>
    {zones.map((z, i) => <div key={i} className="flex gap-2">
      <Input aria-label={`Região ${i + 1}`} placeholder="Região ou cidade" value={z.name} maxLength={60} onChange={e => set({ zones: zones.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} />
      <Input aria-label={`Frete da região ${i + 1}`} type="number" min={0} className="w-28 shrink-0" value={z.fee} onChange={e => set({ zones: zones.map((x, j) => j === i ? { ...x, fee: Math.max(0, Number(e.target.value) || 0) } : x) })} />
      <Button type="button" size="icon" variant="ghost" aria-label={`Remover região ${i + 1}`} onClick={() => set({ zones: zones.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>
    </div>)}
    <Button type="button" variant="outline" onClick={() => set({ zones: [...zones, { name: '', fee: 0 }] })}><Plus className="h-4 w-4" />Adicionar região</Button>
  </section>;
}