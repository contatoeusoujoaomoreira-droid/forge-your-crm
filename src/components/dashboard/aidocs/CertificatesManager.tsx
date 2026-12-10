import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { certificateCall, type SavedCertificate } from '@/lib/aiDocumentCertificates';
import { fileToBase64 } from './api';
import { fmtDate } from '@/lib/aiDocuments';
export default function CertificatesManager() {
  const [certificates, setCertificates] = useState<SavedCertificate[]>([]);
  const [file, setFile] = useState<File | null>(null); const [password, setPassword] = useState('');
  const [label, setLabel] = useState('Certificado da empresa'); const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false); const input = useRef<HTMLInputElement>(null);
  const load = async () => { try { const r = await certificateCall<{ certificates: SavedCertificate[] }>('list'); setCertificates(r.certificates); } catch (e: any) { toast.error(e.message); } };
  useEffect(() => { void load(); }, []);
  const save = async () => {
    if (!file || !/\.p(fx|12)$/i.test(file.name) || file.size > 1_000_000) return toast.error('Selecione um .pfx de até 1 MB.');
    setBusy(true);
    try {
      await certificateCall('save', { label, pfx: await fileToBase64(file), password, consent });
      setPassword(''); setFile(null); setConsent(false); if (input.current) input.current.value = '';
      toast.success('Certificado protegido salvo.'); await load();
    } catch (e: any) { toast.error(e.message); } finally { setBusy(false); }
  };
  return <section className="space-y-4 border-t border-border pt-5">
    <h2 className="flex items-center gap-2 font-semibold text-foreground"><ShieldCheck className="h-5 w-5 text-primary" />Certificado digital A1 da empresa</h2>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3">
        <div><Label htmlFor="certificate-label">Identificação</Label><Input id="certificate-label" value={label} onChange={e => setLabel(e.target.value)} maxLength={120} /></div>
        <div><Label htmlFor="certificate-file">Arquivo A1 (.pfx)</Label><Input id="certificate-file" ref={input} type="file" accept=".pfx,.p12" onChange={e => setFile(e.target.files?.[0] || null)} /></div>
        <div><Label htmlFor="certificate-password">Senha do certificado</Label><Input id="certificate-password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} maxLength={256} /></div>
        <label className="flex items-start gap-2 text-sm text-foreground"><Checkbox checked={consent} onCheckedChange={v => setConsent(v === true)} />Autorizo armazenar o certificado e a senha criptografados para assinar os contratos que eu autorizar individualmente.</label>
        <Button disabled={busy || !file || !consent || label.trim().length < 2} onClick={save}>{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}Salvar certificado protegido</Button>
        <p className="text-xs text-muted-foreground">A senha não é exibida novamente. Não envie certificado ou senha pelo chat. O PDF recebe assinatura digital A1; validação da cadeia ICP-Brasil, revogação e carimbo do tempo não estão incluídos.</p>
      </div>
      <div className="space-y-3">{certificates.map(c => <div key={c.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
        <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" /><div className="min-w-0 flex-1 text-sm"><p className="font-semibold text-foreground">{c.label}</p><p className="break-words text-muted-foreground">{c.holder_name}</p><p className="text-xs text-muted-foreground">Emissor: {c.issuer}</p><p className="text-xs text-muted-foreground">Válido até {fmtDate(c.valid_until)}</p></div>
        <Button size="icon" variant="ghost" disabled={busy} aria-label={`Excluir certificado ${c.label}`} onClick={async () => { if (!window.confirm('Excluir o certificado protegido? PDFs finais já salvos serão preservados.')) return; setBusy(true); try { await certificateCall('delete', { certificate_id: c.id }); await load(); toast.success('Certificado excluído.'); } catch (e: any) { toast.error(e.message); } finally { setBusy(false); } }}><Trash2 className="h-4 w-4" /></Button>
      </div>)}{!certificates.length && <p className="text-sm text-muted-foreground">Nenhum certificado cadastrado.</p>}</div>
    </div>
  </section>;
}
