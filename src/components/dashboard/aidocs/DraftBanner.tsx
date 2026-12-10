import { Button } from '@/components/ui/button';
import { History } from 'lucide-react';

export default function DraftBanner({ label, at, onRestore, onDiscard }: { label: string; at: string; onRestore: () => void; onDiscard: () => void }) {
  return <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm">
    <History className="h-5 w-5 text-primary" />
    <p className="flex-1 text-foreground">Encontramos um rascunho não finalizado{label ? <> de <b>{label}</b></> : ''} ({new Date(at).toLocaleString('pt-BR')}). Deseja continuar de onde parou?</p>
    <Button size="sm" onClick={onRestore}>Continuar de onde parei</Button>
    <Button size="sm" variant="outline" onClick={onDiscard}>Descartar rascunho</Button>
  </div>;
}
