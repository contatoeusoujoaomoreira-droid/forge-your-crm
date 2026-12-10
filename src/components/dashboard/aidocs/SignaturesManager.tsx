import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import SignaturePad from './SignaturePad';
import CertificatesManager from './CertificatesManager';

export default function SignaturesManager() {
  const { user } = useAuth(); const [list, setList] = useState<any[]>([]);
  const [f, setF] = useState<Record<string, string>>({ label: 'Assinatura empresarial' }); const [img, setImg] = useState<{ png: string | null; kind: string }>({ png: null, kind: 'drawn' });
  const load = () => supabase.from('ai_saved_signatures').select('*').order('created_at').then(({ data }) => setList(data || []));
  useEffect(() => { load(); }, []);
  const upload = (file: File) => {
    if (!/image\/(png|jpeg)/.test(file.type) || file.size > 1_000_000) return toast.error('Use PNG ou JPG de até 1 MB.');
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 600; c.height = 180; const g = c.getContext('2d'); if (!g) return; const r = Math.min(600 / im.width, 180 / im.height); g.drawImage(im, (600 - im.width * r) / 2, (180 - im.height * r) / 2, im.width * r, im.height * r); setImg({ png: c.toDataURL('image/png'), kind: 'upload' }); };
    im.src = URL.createObjectURL(file);
  };
  const save = async () => {
    if (!user || !f.holder_name || !img.png) return toast.error('Informe o titular e faça a assinatura.');
    const { error } = await supabase.from('ai_saved_signatures').insert({ ...f, owner_id: user.id, kind: img.kind, image: img.png } as any);
    if (error) return toast.error('Não foi possível salvar.'); toast.success('Assinatura salva.'); load();
  };
  return <div className="space-y-6"><div className="grid gap-4 lg:grid-cols-2">
    <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">Nova assinatura</p>
      <div className="grid gap-2 sm:grid-cols-2">{[['label', 'Identificação (ex.: Representante legal)'], ['holder_name', 'Nome do titular'], ['cpf', 'CPF'], ['role_title', 'Cargo'], ['company', 'Empresa'], ['cnpj', 'CNPJ'], ['email', 'E-mail']].map(([k, l]) => <div key={k}><Label className="text-xs">{l}</Label><Input value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>)}</div>
      <SignaturePad defaultName={f.holder_name} onChange={(png, kind) => setImg({ png, kind })} />
      <label className="inline-flex cursor-pointer items-center gap-1 text-sm text-primary"><Upload className="h-4 w-4" />Ou enviar imagem da assinatura manuscrita<input type="file" accept="image/png,image/jpeg" className="hidden" onChange={e => e.target.files?.[0] && upload(e.target.files[0])} /></label>
      {img.kind === 'upload' && img.png && <img src={img.png} alt="" className="h-16 rounded bg-background" />}
      <Button onClick={save}>Salvar assinatura</Button>
      <p className="text-xs text-muted-foreground">Assinatura desenhada, digitada ou em imagem é eletrônica simples, não certificado ICP-Brasil. Ela nunca é aplicada automaticamente: cada contrato pede sua autorização.</p>
    </div>
    <div className="space-y-2">{list.map(s => <div key={s.id} className="flex items-center gap-3 rounded-xl border border-border p-3"><img src={s.image} alt="" className="h-12 w-32 rounded bg-background object-contain" /><div className="flex-1 text-sm"><p className="font-semibold text-foreground">{s.label}</p><p className="text-xs text-muted-foreground">{s.holder_name} {s.role_title ? `• ${s.role_title}` : ''} {s.company ? `• ${s.company}` : ''}</p></div><Button size="icon" variant="ghost" onClick={async () => { await supabase.from('ai_saved_signatures').delete().eq('id', s.id); load(); }}><Trash2 className="h-4 w-4" /></Button></div>)}
      {!list.length && <p className="text-sm text-muted-foreground">Nenhuma assinatura salva.</p>}</div>
  </div><CertificatesManager /></div>;
}
