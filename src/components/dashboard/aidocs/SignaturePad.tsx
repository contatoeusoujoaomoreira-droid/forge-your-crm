import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** Captura assinatura desenhada ou digitada e entrega como PNG. */
export default function SignaturePad({ onChange, defaultName = '' }: { onChange: (png: string | null, kind: 'drawn' | 'typed') => void; defaultName?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'drawn' | 'typed'>('drawn');
  const [typed, setTyped] = useState(defaultName);
  const drawing = useRef(false); const dirty = useRef(false);
  const ctx = () => ref.current!.getContext('2d')!;
  // Papel branco desenhado no próprio canvas: a assinatura fica legível no tema escuro e no PDF.
  const paper = () => { const c = ref.current!, g = ctx(); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); };
  const clear = () => { paper(); dirty.current = false; onChange(null, mode); };
  useEffect(() => { paper(); }, []); // eslint-disable-line
  useEffect(() => {
    if (mode !== 'typed' || !ref.current) return;
    const c = ref.current, g = ctx(); paper();
    if (!typed.trim()) return onChange(null, 'typed');
    g.fillStyle = '#111'; g.font = 'italic 46px "Brush Script MT", "Segoe Script", cursive'; g.textBaseline = 'middle'; g.fillText(typed, 16, c.height / 2);
    onChange(c.toDataURL('image/png'), 'typed');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed, mode]);
  const pos = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [(e.clientX - r.left) * (ref.current!.width / r.width), (e.clientY - r.top) * (ref.current!.height / r.height)]; };
  return <div className="space-y-2">
    <div className="flex gap-2">
      <Button type="button" size="sm" variant={mode === 'drawn' ? 'default' : 'outline'} onClick={() => { setMode('drawn'); clear(); }}>Desenhar</Button>
      <Button type="button" size="sm" variant={mode === 'typed' ? 'default' : 'outline'} onClick={() => setMode('typed')}>Digitar</Button>
      <Button type="button" size="sm" variant="ghost" onClick={clear}>Limpar</Button>
    </div>
    {mode === 'typed' && <Input value={typed} onChange={e => setTyped(e.target.value)} placeholder="Digite seu nome" />}
    <canvas ref={ref} width={600} height={180} className="w-full touch-none rounded-md border border-dashed border-border bg-background"
      onPointerDown={e => { if (mode !== 'drawn') return; drawing.current = true; const [x, y] = pos(e); const g = ctx(); g.lineWidth = 2.6; g.lineCap = 'round'; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(x, y); (e.target as Element).setPointerCapture(e.pointerId); }}
      onPointerMove={e => { if (!drawing.current) return; const [x, y] = pos(e); ctx().lineTo(x, y); ctx().stroke(); dirty.current = true; }}
      onPointerUp={() => { if (!drawing.current) return; drawing.current = false; if (dirty.current) onChange(ref.current!.toDataURL('image/png'), 'drawn'); }} />
  </div>;
}
