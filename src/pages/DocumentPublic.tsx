import { useEffect, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Download, Eye, EyeOff, FileSignature, KeyRound, Loader2, Moon, Sun, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import DocContent from '@/components/dashboard/aidocs/DocContent';
import SignaturePad from '@/components/dashboard/aidocs/SignaturePad';
import { STATUS_LABEL, brl, fmtDate } from '@/lib/aiDocuments';
import { downloadDocumentPdf } from '@/lib/aiDocumentPdf';
import { certificateCall, saveFinalPdf } from '@/lib/aiDocumentCertificates';

export default function DocumentPublic() {
  const { slug = '' } = useParams(); const [sp] = useSearchParams(); const token = sp.get('t') || '';
  const [doc, setDoc] = useState<any>(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [sig, setSig] = useState<{ png: string | null; kind: 'drawn' | 'typed' }>({ png: null, kind: 'drawn' });
  const [name, setName] = useState(''); const [cpf, setCpf] = useState(''); const [consent, setConsent] = useState(false); const [note, setNote] = useState('');
  const [method, setMethod] = useState<'normal' | 'a1'>('normal'); const [pfx, setPfx] = useState<{ name: string; b64: string } | null>(null); const [pfxPass, setPfxPass] = useState(''); const [needPass, setNeedPass] = useState(false); const [passError, setPassError] = useState(''); const [showPass, setShowPass] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light' | null>(null);
  const viewed = useRef(false); const contentRef = useRef<HTMLDivElement>(null);
  const call = async (action: string, extra: Record<string, unknown> = {}) => {
    const { data, error } = await supabase.functions.invoke('ai-documents', { body: { action, slug, token, ...extra } });
    if (error) { let m = 'Não foi possível concluir.'; try { m = (await (error as any).context.json()).error || m; } catch { /* sem corpo */ } throw new Error(m); }
    return data;
  };
  useEffect(() => { document.title = 'Documento'; call('public_get').then(d => { setDoc(d.document); setTheme(t => t || (d.document.public_theme === 'light' ? 'light' : 'dark')); }).catch(e => setError(e.message)); /* eslint-disable-next-line */ }, [slug, token]);
  // Visualização efetiva: o conteúdo precisa ficar visível por 5 segundos (abrir o link não conta como leitura).
  useEffect(() => {
    if (!doc || !contentRef.current) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !viewed.current) timer = window.setTimeout(() => { viewed.current = true; call('public_viewed').catch(() => {}); }, 5000);
      else if (timer) clearTimeout(timer);
    }, { threshold: 0.3 });
    io.observe(contentRef.current); return () => { io.disconnect(); if (timer) clearTimeout(timer); };
    // eslint-disable-next-line
  }, [doc?.id]);

  if (error) return <div className="grid min-h-screen place-items-center bg-background p-6 text-center"><div><XCircle className="mx-auto mb-3 h-10 w-10 text-destructive" /><p className="text-lg font-semibold text-foreground">{error}</p></div></div>;
  if (!doc) return <div className="grid min-h-screen place-items-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  const b = doc.branding || {};
  const mySigner = doc.signers.find((s: any) => s.party_role !== 'contratado' && s.status !== 'signed');
  const allSigned = doc.status === 'signed';
  const download = async () => { if (!allSigned) return downloadDocumentPdf(doc, doc.signers); setBusy(true); try { saveFinalPdf(await certificateCall('public_download', { slug, token })); } catch (e: any) { toast.error(e.message); } finally { setBusy(false); } };
  const decide = async (decision: 'accepted' | 'refused') => { setBusy(true); try { setDoc((await call('public_decide', { decision, note })).document); toast.success(decision === 'accepted' ? 'Proposta aprovada!' : 'Resposta registrada.'); } catch (e: any) { toast.error(e.message); } setBusy(false); };
  const sign = async () => {
    if (!sig.png) return toast.error('Faça sua assinatura.');
    setBusy(true); try { setDoc((await call('public_sign', { signer_id: mySigner.id, name, cpf, image: sig.png, kind: sig.kind, consent })).document); toast.success('Assinatura registrada!'); } catch (e: any) { toast.error(e.message); } setBusy(false);
  };
  const pickPfx = (f?: File) => { if (!f) return; if (f.size > 1_000_000) return toast.error('Use um arquivo .pfx de até 1 MB.'); const r = new FileReader(); r.onload = () => { setPfx({ name: f.name, b64: String(r.result).split(',')[1] || '' }); setPfxPass(''); setNeedPass(false); setPassError(''); setShowPass(false); }; r.readAsDataURL(f); };
  const othersPending = mySigner ? doc.signers.some((s: any) => s.id !== mySigner.id && s.status !== 'signed') : false;
  const signA1 = async () => {
    if (!pfx) return toast.error('Selecione o arquivo do certificado.');
    if (needPass && !pfxPass) return setPassError('Digite a senha do seu certificado para concluir a assinatura.');
    setBusy(true); setPassError('');
    try { const r = await certificateCall('public_sign_a1', { slug, token, signer_id: mySigner.id, pfx: pfx.b64, password: pfxPass, consent }); setPfxPass(''); setPfx(null); setNeedPass(false); toast.success('Contrato assinado com seu certificado!'); saveFinalPdf(r); setDoc((await call('public_get')).document); }
    catch (e: any) {
      // A senha só é pedida quando o servidor informa que o arquivo é protegido ou que a senha digitada não abriu o arquivo.
      const msg = String(e.message || '');
      if (/possui senha/i.test(msg)) { setNeedPass(true); setPassError(''); }
      else if (/senha do certificado incorreta/i.test(msg)) { setNeedPass(true); setShowPass(true); setPassError('Senha incorreta. Confira o que foi digitado (maiúsculas, minúsculas e números) e tente de novo.'); }
      else if (/não foi possível abrir este certificado/i.test(msg)) { setNeedPass(true); setShowPass(true); setPassError(msg); }
      else toast.error(msg);
    } finally { setBusy(false); }
  };
  return <div className={`${theme === 'light' ? 'light' : 'dark'} min-h-screen bg-background text-foreground`} style={{ colorScheme: theme === 'light' ? 'light' : 'dark' }}><div className="min-h-screen bg-muted/30">
    <header className="border-b border-border bg-card"><div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-4">
      {b.logo && <img src={b.logo} alt="" className="h-10 w-10 rounded object-contain" />}
      <div className="min-w-0 flex-1"><p className="truncate font-bold text-foreground">{b.company || 'Documento'}</p><p className="text-xs text-muted-foreground">{doc.number}</p></div>
      <Badge variant="secondary">{STATUS_LABEL[doc.status] || doc.status}</Badge>
      <Button size="icon" variant="ghost" aria-label={theme === 'light' ? 'Usar fundo escuro' : 'Usar fundo claro'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</Button>
    </div></header>
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-6">
      <section className="rounded-xl border border-border bg-card p-5 sm:p-8">
        <h1 className="text-2xl font-bold text-foreground">{doc.title}</h1>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
          {(doc.client_company || doc.client_name) && <span>Para: <strong className="text-foreground">{doc.client_company || doc.client_name}</strong></span>}
          {doc.amount > 0 && <span>Valor: <strong className="text-foreground">{brl(doc.amount)}</strong></span>}
          {doc.expires_at && <span>Válido até {fmtDate(doc.expires_at)}</span>}
        </div>
        <div ref={contentRef} className="mt-6 border-t border-border pt-4"><DocContent content={doc.content} /></div>
      </section>

      {doc.doc_type === 'contract' && doc.signers.length > 0 && <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-3 font-bold text-foreground">Assinaturas</h2>
        <div className="grid gap-3 sm:grid-cols-2">{doc.signers.map((s: any) => <div key={s.id} className="rounded-lg border border-border p-3">
          {s.signature_image ? <img src={s.signature_image} alt={`Assinatura de ${s.name}`} className="h-16 bg-background object-contain" /> : <div className="h-16" />}
          <p className="mt-1 text-sm font-semibold text-foreground">{s.name}</p>{s.signature_kind === 'certificate_a1' && <Badge variant="secondary">Certificado digital A1 autorizado</Badge>}{s.signature_kind === 'certificate_a1_client' && <Badge variant="secondary">Assinado com certificado digital A1</Badge>}
          <p className="text-xs text-muted-foreground">{s.party_role} • {s.status === 'signed' ? `assinado em ${fmtDate(s.signed_at)}` : 'pendente'}</p>
        </div>)}</div>
      </section>}

      {doc.doc_type === 'proposal' && ['sent', 'viewed'].includes(doc.status) && <section className="space-y-3 rounded-xl border border-border bg-card p-5">
        <h2 className="font-bold text-foreground">Sua resposta</h2>
        <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Comentário (opcional)" maxLength={1000} />
        <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={() => decide('accepted')}><CheckCircle2 className="mr-1 h-4 w-4" />Aprovar proposta</Button><Button variant="outline" disabled={busy} onClick={() => decide('refused')}>Recusar</Button></div>
      </section>}

      {doc.doc_type === 'contract' && mySigner && <section className="space-y-3 rounded-xl border border-primary/40 bg-card p-5">
        <h2 className="flex items-center gap-2 font-bold text-foreground"><FileSignature className="h-5 w-5 text-primary" />Assinar como {mySigner.name}</h2>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Forma de assinatura">
          <Button type="button" size="sm" variant={method === 'normal' ? 'default' : 'outline'} onClick={() => setMethod('normal')}><FileSignature className="mr-1 h-4 w-4" />Assinar na tela</Button>
          <Button type="button" size="sm" variant={method === 'a1' ? 'default' : 'outline'} onClick={() => setMethod('a1')}><KeyRound className="mr-1 h-4 w-4" />Certificado digital A1</Button>
        </div>
        {method === 'normal' ? <>
          <div className="grid gap-2 sm:grid-cols-2"><Input value={name} onChange={e => setName(e.target.value)} placeholder="Nome completo" /><Input value={cpf} onChange={e => setCpf(e.target.value)} placeholder="CPF" inputMode="numeric" /></div>
          <SignaturePad defaultName={name} onChange={(png, kind) => setSig({ png, kind })} />
          <label className="flex items-start gap-2 text-sm text-foreground"><Checkbox checked={consent} onCheckedChange={v => setConsent(!!v)} className="mt-0.5" />Li o documento completo e autorizo a aplicação da minha assinatura eletrônica nesta versão.</label>
          <Button disabled={busy || !consent} onClick={sign}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <FileSignature className="mr-1 h-4 w-4" />}Assinar documento</Button>
        </> : othersPending ? <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">A assinatura com certificado fecha o contrato, por isso fica disponível quando as outras partes já tiverem assinado. Você pode assinar na tela agora ou voltar depois.</p> : <>
          <div className="space-y-2">
            <label className="block text-sm text-foreground">Arquivo do certificado (.pfx ou .p12)<Input type="file" accept=".pfx,.p12,application/x-pkcs12" className="mt-1" onChange={e => pickPfx(e.target.files?.[0])} /></label>
            {pfx && <p className="text-xs text-muted-foreground">Selecionado: {pfx.name}</p>}
            {needPass && <div className="rounded-lg border border-primary/40 bg-primary/5 p-3">
              <label htmlFor="pfx-pass" className="block text-sm font-medium text-foreground">Este certificado possui senha. Digite a senha do seu certificado para concluir a assinatura:</label>
              <div className="relative mt-2"><Input id="pfx-pass" type={showPass ? 'text' : 'password'} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoFocus className="pr-11 text-foreground" value={pfxPass} onChange={e => { setPfxPass(e.target.value); setPassError(''); }} onKeyDown={e => { if (e.key === 'Enter' && consent && !busy) signA1(); }} placeholder="Senha do certificado" /><button type="button" onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground">{showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              {passError && <p role="alert" className="mt-2 text-sm text-destructive">{passError}</p>}
            </div>}
          </div>
          <label className="flex items-start gap-2 text-sm text-foreground"><Checkbox checked={consent} onCheckedChange={v => setConsent(!!v)} className="mt-0.5" />Li o documento completo e autorizo assinar esta versão com meu certificado digital A1.</label>
          <Button disabled={busy || !consent || !pfx} onClick={signA1}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <KeyRound className="mr-1 h-4 w-4" />}{needPass ? 'Confirmar assinatura' : 'Assinar com certificado'}</Button>
          <p className="text-xs text-muted-foreground">Se o certificado tiver senha, ela será pedida na hora de assinar. O arquivo e a senha não ficam guardados.</p>
        </>}
      </section>}

      <div className="flex flex-wrap gap-2">
        <Button variant={allSigned ? 'default' : 'outline'} disabled={busy} onClick={download}><Download className="mr-1 h-4 w-4" />{allSigned ? 'Baixar contrato assinado (PDF)' : 'Baixar PDF'}</Button>
      </div>
      <p className="text-center text-xs text-muted-foreground">{doc.signers.some((s: any) => s.signature_kind?.startsWith('certificate_a1')) ? 'PDF final com assinatura digital A1 e evidências das demais partes. Sem validação automática da cadeia ICP-Brasil, revogação ou carimbo do tempo.' : 'Assinatura eletrônica com registro de data, hora, IP e versão do conteúdo. Não substitui certificado digital ICP-Brasil.'}</p>
    </main>
  </div></div>;
}
