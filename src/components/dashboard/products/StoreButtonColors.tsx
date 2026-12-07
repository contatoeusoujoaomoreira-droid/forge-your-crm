import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RotateCcw } from 'lucide-react';

export default function StoreButtonColors({ config, primaryColor, onConfig }: { config: any; primaryColor?: string; onConfig: (key: string, value: any) => void }) {
  const pickerColor = (key: string) => {
    const fallback = key.includes('text') ? '#ffffff' : key.startsWith('whatsapp') ? config?.whatsapp_button_bg || '#15803d' : config?.buy_button_bg || primaryColor || '#d91226';
    return /^#[0-9a-f]{6}$/i.test(config?.[key] || '') ? config[key] : /^#[0-9a-f]{6}$/i.test(fallback) ? fallback : '#ffffff';
  };
  return <section className="space-y-3 md:col-span-2 border-t border-border pt-4">
    <h3 className="font-semibold">Cores dos botões</h3>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[
        ['buy_button_bg', 'Botão Comprar — fundo'],
        ['buy_button_text', 'Botão Comprar — texto'],
        ['buy_button_hover', 'Botão Comprar — ao passar o mouse ou clicar'],
        ['whatsapp_button_bg', 'Botão WhatsApp — fundo'],
        ['whatsapp_button_text', 'Botão WhatsApp — texto'],
        ['whatsapp_button_hover', 'Botão WhatsApp — ao passar o mouse ou clicar'],
      ].map(([key, label]) => <div key={key} className="space-y-1">
        <Label htmlFor={key}>{label}</Label>
        <div className="flex gap-2">
          <Input type="color" aria-label={`Selecionar ${label}`} className="w-12 p-1 shrink-0" value={pickerColor(key)} onChange={e => onConfig(key, e.target.value)} />
          <Input id={key} maxLength={7} placeholder="Cor padrão" value={config?.[key] || ''} onChange={e => onConfig(key, e.target.value)} />
          <Button type="button" variant="ghost" size="icon" aria-label={`Restaurar ${label}`} title="Usar cor padrão" onClick={() => onConfig(key, null)}><RotateCcw className="h-4 w-4" /></Button>
        </div>
      </div>)}
    </div>
  </section>;
}