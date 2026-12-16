import { useEffect, useMemo, useRef, useState } from 'react';
import qrcode from 'qrcode-generator';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle, ArrowLeft, Check, CheckCircle2, Copy, Download, ExternalLink, FileSignature, History, Loader2, Mail, MessageCircle, Moon, Pencil, QrCode, Save, Sparkles, Sun, Trash2, Unlock, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { canReopenForEdit, STATUS_LABEL, brl, fmtDate, publicPath, type AiDoc } from '@/lib/aiDocuments';
import { downloadDocumentPdf } from '@/lib/aiDocumentPdf';
import DocContent from './DocContent';
import { certificateCall, saveFinalPdf, type SavedCertificate } from '@/lib/aiDocumentCertificates';
import { aiCall, logEvent, uniqueSlug } from './api';

const EVENT_LABEL: Record<string, string> = { created: 'Documento criado', edited: 'Documento revisado', approved: 'Aprovado pelo Super Admin', sent: 'Documento enviado', link_opened: 'Link acessado', document_viewed: 'Documento visualizado', proposal_accepted: 'Proposta aprovada', proposal_refused: 'Proposta recusada', signature_completed: 'Assinatura concluída', all_signed: 'Todas as assinaturas concluídas', slug_changed: 'Link alterado', reopened: 'Reaberto para edição (assinatura da empresa retirada)', ai_run: 'Ajuste com IA', link_disabled: 'Link desativado' };
const QUICK = ['Melhorar redação', 'Tornar mais formal', 'Detalhar cláusula', 'Simplificar linguagem', 'Identificar riscos', 'Verificar inconsistências', 'Identificar informações faltantes'];

export default function DocumentDetail({ id, onBack, onMakeContract }: { id: string; onBack: () => void; onMakeContract: (proposalId: string) => void }) {
  const { user } = useAuth();
  const [doc, setDoc] = useState<AiDoc | null>(null); const [signers, setSigners] = useState<any[]>([]); const [events, setEvents] = useState<any[]>([]);
  const [content, setContent] = useState(''); const [busy, setBusy] = useState(''); const [saved, setSaved] = useState(true); const [saving, setSaving] = useState(false); const [saveError, setSaveError] = useState(false); const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [settings, setSettings] = useState<any>(null); const [sigs, setSigs] = useState<any[]>([]); const [sigId, setSigId] = useState(''); const [sigConsent, setSigConsent] = useState(false);
  const [slug, setSlug] = useState(''); const [msg, setMsg] = useState(''); const [showQr, setShowQr] = useState(false); const [showDiff, setShowDiff] = useState(false);
  const [ns, setNs] = useState({ name: '', cpf: '', email: '', party_role: 'contratante', order_index: 1 });
  const [signMethod, setSignMethod] = useState('normal'); const [certificates, setCertificates] = useState<SavedCertificate[]>([]); const [certId, setCertId] = useState('');
  const [info, setInfo] = useState({ title: '', client_name: '', client_company: '', client_email: '', client_phone: '', amount: '' });
  const ta = useRef<HTMLTextAreaElement>(null);
  const load = async () => {
    const [{ data: d }, { data: s }, { data: e }] = await Promise.all([
      supabase.from('ai_documents').select('*').eq('id', id).single(),
      supabase.from('ai_document_signers').select('*').eq('document_id', id).order('order_index'),
      supabase.from('ai_document_events').select('*').eq('document_id', id).order('created_at'),
    ]);
    setDoc(d as any); setContent(d?.content || ''); if (d) setInfo({ title: d.title || '', client_name: d.client_name || '', client_company: d.client_company || '', client_email: d.client_email || '', client_phone: d.client_phone || '', amount: String(d.amount ?? '') }); setSlug(d?.slug || ''); setSigners(s || []); setEvents(e || []); setSaved(true);
  };
  useEffect(() => { load();
    supabase.from('ai_document_settings').select('*').maybeSingle().then(({ data }) => setSettings(data));
    supabase.from('ai_saved_signatures').select('*').order('created_at').then(({ data }) => setSigs(data || []));
    certificateCall<{ certificates: SavedCertificate[] }>('list').then(r => setCertificates(r.certificates)).catch(() => {});
    // eslint-disable-next-line
  }, [id]);
  const link = doc ? `${window.location.origin}${publicPath(doc)}` : '';
  useEffect(() => { if (doc) setMsg((settings?.whatsapp_message || 'Olá, [nome]. Preparei seu documento. Você pode visualizar todos os detalhes pelo link abaixo:\n\n[link]').replace('[nome]', doc.client_name || doc.client_company || '').replace('[link]', link)); }, [doc?.id, settings, link]);
  const locked = signers.some(s => s.status === 'signed');
  const canReopen = !!doc && canReopenForEdit(doc.status, signers);
  const kindLabel = doc?.doc_type === 'proposal' ? 'Proposta' : 'Contrato';
  const contentRef = useRef(''); contentRef.current = content; const docRef = useRef<AiDoc | null>(null); docRef.current = doc;
  // Grava o texto no banco; usado pelo salvamento automático e pelo botão "Salvar".
  const saveContent = async (manual = false) => {
    const cur = docRef.current; if (!cur || locked) return;
    const text = contentRef.current;
    if (text === cur.content) { if (manual) { setSavedAt(new Date()); toast.success(`${kindLabel} já está salvo.`); } return; }
    setSaving(true); setSaveError(false);
    const wasApproved = !!cur.approved_at;
    const patch: any = { content: text, ...(wasApproved ? { approved_at: null, status: 'draft' } : {}) };
    const { error } = await supabase.from('ai_documents').update(patch).eq('id', cur.id);
    setSaving(false);
    if (error) { setSaveError(true); toast.error('Não foi possível salvar o texto. Confira a internet e clique em Salvar de novo.'); return; }
    setDoc(prev => prev ? { ...prev, ...patch } : prev); setSavedAt(new Date()); setSaved(contentRef.current === text);
    if (manual) toast.success(`${kindLabel} salvo com sucesso.`);
    if (wasApproved) toast.info('O texto mudou, então o documento voltou para rascunho. Aprove de novo para liberar o link.');
  };
  // Salvamento automático do texto (2s após parar de digitar).
  useEffect(() => {
    if (!doc || content === doc.content || locked) return; setSaved(false);
    const t = setTimeout(() => saveContent(), 2000); return () => clearTimeout(t);
  }, [content]); // eslint-disable-line
  // Avisa antes de fechar a aba com texto ainda não gravado.
  useEffect(() => {
    if (saved) return; const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn);
  }, [saved]);
  const reopen = async () => {
    if (!window.confirm('Reabrir para edição? Sua assinatura neste contrato será retirada e o link do cliente fica bloqueado até você aprovar e assinar de novo.')) return;
    setBusy('reopen'); const { error } = await (supabase as any).rpc('reopen_ai_document_for_edit', { p_document_id: doc!.id }); setBusy('');
    if (error) return toast.error(error.message || 'Não foi possível reabrir.');
    toast.success('Contrato reaberto. Edite o texto, depois aprove e assine de novo.'); load();
  };
  const update = async (patch: Partial<AiDoc>, ev?: string, meta: Record<string, unknown> = {}) => {
    const { error } = await supabase.from('ai_documents').update(patch as any).eq('id', doc!.id);
    if (error) return toast.error('Não foi possível salvar.');
    if (ev) await logEvent(doc as any, ev, user?.email, meta); await load();
  };
  const saveVersion = async () => {
    const versions = [...(doc!.versions || []), { at: new Date().toISOString(), by: user?.email, note: 'Versão salva manualmente', content }];
    await update({ content, versions } as any, 'edited', { versions: versions.length }); toast.success('Versão salva no histórico.');
  };
  const quick = async (instruction: string) => {
    const el = ta.current!; const [a, b] = [el.selectionStart, el.selectionEnd]; const sel = content.slice(a, b);
    if (!sel.trim()) return toast.error('Selecione o trecho no editor primeiro.');
    setBusy(instruction);
    try {
      const r = await aiCall<{ content: string; warnings: string[] }>('ai_edit', { text: sel, instruction, document_id: doc!.id });
      const analysis = /Identificar|Verificar/.test(instruction);
      if (analysis) toast.info(r.content.slice(0, 600), { duration: 15000 }); else setContent(content.slice(0, a) + r.content + content.slice(b));
      if (r.warnings.length) await supabase.from('ai_documents').update({ ai_warnings: [...(doc!.ai_warnings || []), ...r.warnings] }).eq('id', doc!.id);
    } catch (e: any) { toast.error(e.message); }
    setBusy('');
  };
  const saveSlug = async () => {
    const want = await uniqueSlug(slug, doc!.id);
    if (want === doc!.slug) return;
    await update({ slug: want, previous_slugs: [...(doc!.previous_slugs || []), doc!.slug] } as any, 'slug_changed', { from: doc!.slug, to: want });
    toast.success(want !== slug ? `Esse endereço já existia; usamos "${want}".` : 'Link atualizado. O endereço anterior continua levando a este documento.');
  };
  const markSent = async (via: string) => {
    if (!doc!.approved_at) { toast.error('Aprove o documento antes de enviar.'); return false; }
    if (!doc!.sent_at || doc!.status === 'approved') await update({ status: 'sent', sent_at: new Date().toISOString() } as any, 'sent', { via }); else await logEvent(doc as any, 'sent', user?.email, { via });
    return true;
  };
  const addSigner = async () => {
    if (ns.name.trim().length < 3) return toast.error('Informe o nome do signatário.');
    await supabase.from('ai_document_signers').insert({ ...ns, document_id: doc!.id, owner_id: user!.id } as any); setNs({ name: '', cpf: '', email: '', party_role: 'contratante', order_index: ns.order_index + 1 }); load();
  };
  const adminSign = async () => {
    if (!doc) return;
    setBusy('sign'); try { if (signMethod === 'a1') await certificateCall('authorize', { document_id: doc.id, certificate_id: certId, consent: sigConsent }); else await aiCall('admin_sign', { document_id: doc.id, signature_id: sigId, consent: sigConsent }); toast.success(signMethod === 'a1' ? 'A1 autorizado para o PDF final, após todas as assinaturas.' : 'Sua assinatura foi aplicada a esta versão.'); setSigConsent(false); load(); } catch (e: any) { toast.error(e.message); } setBusy('');
  };
  const download = async () => { if (!doc) return; if (doc.status !== 'signed') return downloadDocumentPdf({ ...doc, content }, doc.doc_type === 'contract' ? signers : []); setBusy('download'); try { saveFinalPdf(await certificateCall('download', { document_id: doc.id })); } catch (e: any) { toast.error(e.message); } finally { setBusy(''); } };
  const saveInfo = async () => {
    if (info.title.trim().length < 2) return toast.error('Informe o título.');
    await update({ title: info.title.trim(), client_name: info.client_name.trim() || null, client_company: info.client_company.trim() || null, client_email: info.client_email.trim() || null, client_phone: info.client_phone.trim() || null, amount: Number(info.amount.replace(',', '.')) || 0 } as any, 'edited', { dados: true });
    toast.success('Dados atualizados.');
  };
  const removeDoc = async () => {
    const msgDel = doc!.status === 'signed' ? `ATENÇÃO: ${doc!.number} já está assinado. Baixe o PDF assinado antes, pois a exclusão apaga o documento, as assinaturas e o PDF final. Excluir mesmo assim?` : `Excluir ${doc!.number}? Esta ação não pode ser desfeita.`;
    if (!window.confirm(msgDel)) return;
    const { error } = await supabase.from('ai_documents').delete().eq('id', doc!.id);
    if (error) return toast.error('Não foi possível excluir.');
    toast.success('Documento excluído.'); onBack();
  };
  const qr = useMemo(() => { if (!showQr || !link) return ''; const q = qrcode(0, 'M'); q.addData(link); q.make(); return q.createDataURL(5); }, [showQr, link]);
  const diff = useMemo(() => {
    const orig = (doc?.versions?.[0]?.content || '').split('\n'); const cur = content.split('\n'); const so = new Set(orig), sc = new Set(cur);
    return [...orig.filter(l => l.trim() && !sc.has(l)).map(l => ({ t: '-', l })), ...cur.filter(l => l.trim() && !so.has(l)).map(l => ({ t: '+', l }))];
  }, [showDiff, content, doc?.versions]);
  if (!doc) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;

  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="mr-1 h-4 w-4" />Voltar</Button>
      <div className="min-w-0 flex-1"><p className="truncate font-bold text-foreground">{doc.title}</p><p className="text-xs text-muted-foreground">{doc.number} • {doc.doc_type === 'proposal' ? 'Proposta' : 'Contrato'} • {brl(doc.amount)}</p></div>
      <Badge>{STATUS_LABEL[doc.status] || doc.status}</Badge>
      <Button size="sm" variant="outline" disabled={busy === 'download'} onClick={download}><Download className="mr-1 h-4 w-4" />{doc.status === 'signed' ? 'Baixar assinado' : 'PDF'}</Button>
      <Button size="sm" variant="outline" className="text-destructive" onClick={removeDoc}><Trash2 className="mr-1 h-4 w-4" />Excluir</Button>
    </div>

    <section className="space-y-3 rounded-xl border border-border p-4">
      <p className="flex items-center gap-2 font-semibold text-foreground"><Pencil className="h-4 w-4" />Dados do documento</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3"><Label className="text-xs">Título</Label><Input value={info.title} disabled={locked} onChange={e => setInfo({ ...info, title: e.target.value })} /></div>
        <div><Label className="text-xs">Nome do cliente</Label><Input value={info.client_name} onChange={e => setInfo({ ...info, client_name: e.target.value })} /></div>
        <div><Label className="text-xs">Empresa do cliente</Label><Input value={info.client_company} onChange={e => setInfo({ ...info, client_company: e.target.value })} /></div>
        <div><Label className="text-xs">Valor (R$)</Label><Input inputMode="decimal" value={info.amount} disabled={locked} onChange={e => setInfo({ ...info, amount: e.target.value })} /></div>
        <div><Label className="text-xs">E-mail</Label><Input value={info.client_email} onChange={e => setInfo({ ...info, client_email: e.target.value })} /></div>
        <div><Label className="text-xs">WhatsApp</Label><Input value={info.client_phone} onChange={e => setInfo({ ...info, client_phone: e.target.value })} /></div>
        <div><Label className="text-xs">Aparência do link do cliente</Label><Select value={(doc as any).public_theme || 'dark'} onValueChange={v => update({ public_theme: v } as any)}><SelectTrigger aria-label="Aparência do link do cliente"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="dark"><span className="flex items-center gap-2"><Moon className="h-4 w-4" />Fundo escuro</span></SelectItem><SelectItem value="light"><span className="flex items-center gap-2"><Sun className="h-4 w-4" />Fundo branco</span></SelectItem></SelectContent></Select></div>
      </div>
      <div className="flex flex-wrap items-center gap-2"><Button size="sm" onClick={saveInfo}>Salvar dados</Button><p className="text-xs text-muted-foreground">{locked ? 'Já existe assinatura: título, valor e texto ficam travados para proteger o que foi assinado.' : 'O texto do contrato é editado no editor abaixo e salva sozinho.'} O cliente também pode trocar entre claro e escuro no link.</p></div>
    </section>

    {!!doc.ai_warnings?.length && <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm"><p className="mb-1 font-semibold text-foreground">Pontos para revisão humana</p><ul className="list-disc pl-5 text-muted-foreground">{doc.ai_warnings.slice(0, 12).map((w: string, i: number) => <li key={i}>{w}</li>)}</ul></div>}

    {locked && <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm">
      <p className="min-w-0 flex-1 text-foreground">{canReopen ? 'Você já assinou este contrato, por isso o texto está travado. Como o cliente ainda não assinou, você pode reabrir para editar: sua assinatura é retirada e, depois de editar, é só aprovar e assinar de novo.' : 'O cliente já assinou este contrato. Para proteger o que foi assinado, o texto não pode mais ser alterado.'}</p>
      {canReopen && <Button size="sm" onClick={reopen} disabled={busy === 'reopen'}>{busy === 'reopen' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Unlock className="mr-1 h-4 w-4" />}Reabrir para edição</Button>}
    </div>}

    <div className="grid gap-4 xl:grid-cols-2">
      <section className="space-y-2 rounded-xl border border-border p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-foreground">Editor {locked && '(bloqueado: já existe assinatura)'}</p><span className="flex items-center gap-1 text-xs text-muted-foreground" aria-live="polite">{locked ? 'Texto travado' : saveError ? <span className="flex items-center gap-1 text-destructive"><AlertCircle className="h-3.5 w-3.5" />Não salvo</span> : saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin" />Salvando…</> : !saved ? 'Alterações ainda não salvas' : <span className="flex items-center gap-1 text-primary"><Check className="h-3.5 w-3.5" />Salvo{savedAt ? ` às ${savedAt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : ''}</span>}</span></div>
        <Textarea ref={ta} value={content} onChange={e => setContent(e.target.value)} disabled={locked} rows={22} className="font-mono text-xs" />
        <div className="flex flex-wrap gap-1">{QUICK.map(q => <Button key={q} size="sm" variant="outline" className="h-7 text-xs" disabled={!!busy || locked} onClick={() => quick(q)}>{busy === q ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Sparkles className="mr-1 h-3 w-3" />}{q}</Button>)}</div>
        <p className="text-xs text-muted-foreground">Selecione um trecho e clique na ação. Use "## Título" para seções e "- " para listas.</p>
        <div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => saveContent(true)} disabled={locked || saving}>{saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}Salvar {kindLabel.toLowerCase()}</Button><Button size="sm" variant="secondary" onClick={saveVersion} disabled={locked}><History className="mr-1 h-4 w-4" />Salvar versão</Button><Button size="sm" variant="ghost" onClick={() => setShowDiff(!showDiff)}>Comparar com original</Button></div>
        {showDiff && <div className="max-h-60 overflow-auto rounded border border-border p-2 font-mono text-xs">{diff.length ? diff.map((d, i) => <p key={i} className={d.t === '+' ? 'text-primary' : 'text-destructive line-through'}>{d.t} {d.l}</p>) : 'Sem alterações.'}</div>}
        <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Histórico de versões ({doc.versions?.length || 0})</summary>{(doc.versions || []).map((v: any, i: number) => <div key={i} className="flex items-center justify-between border-b border-border py-1"><span>{fmtDate(v.at)} — {v.by} — {v.note}</span>{!locked && <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => setContent(v.content)}>Restaurar</Button>}</div>)}</details>
      </section>
      <section className="max-h-[720px] overflow-auto rounded-xl border border-border bg-card p-5"><p className="mb-2 text-xs uppercase text-muted-foreground">Visualização em tempo real</p><DocContent content={content} /></section>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <section className="space-y-3 rounded-xl border border-border p-4">
        <p className="font-semibold text-foreground">1. Aprovação e link</p>
        {!doc.approved_at ? <Button onClick={() => update({ status: 'approved', approved_at: new Date().toISOString() } as any, 'approved')}><CheckCircle2 className="mr-1 h-4 w-4" />Aprovar documento (sai de rascunho)</Button>
          : <p className="text-sm text-primary">Aprovado em {fmtDate(doc.approved_at)}</p>}
        <div className="flex items-end gap-2"><div className="flex-1"><Label className="text-xs">Endereço personalizado</Label><Input value={slug} onChange={e => setSlug(e.target.value)} /></div><Button size="sm" variant="secondary" onClick={saveSlug}>Salvar</Button></div>
        <p className="break-all text-xs text-muted-foreground">{link}</p>
        <div className="grid grid-cols-2 gap-2"><div><Label className="text-xs">Expira em</Label><Input type="date" value={doc.expires_at?.slice(0, 10) || ''} onChange={e => { const v = e.target.value; if (!v) return update({ expires_at: null } as any); if (Number(v.slice(0, 4)) < new Date().getFullYear()) return; update({ expires_at: new Date(v + 'T23:59:59').toISOString() } as any); }} /></div>
          <div><Label className="text-xs">Limite de acessos</Label><Input type="number" min={0} value={doc.max_views ?? ''} onChange={e => update({ max_views: e.target.value ? Number(e.target.value) : null } as any)} /></div></div>
        <label className="flex items-center gap-2 text-sm text-foreground"><Switch checked={doc.link_active} onCheckedChange={v => update({ link_active: v } as any, v ? undefined : 'link_disabled')} />Link ativo</label>
        <p className="text-xs text-muted-foreground">O endereço é só um nome amigável: o acesso é protegido por um código secreto no link.</p>
      </section>
      <section className="space-y-3 rounded-xl border border-border p-4">
        <p className="font-semibold text-foreground">2. Compartilhar</p>
        <Textarea rows={4} value={msg} onChange={e => setMsg(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={async () => { if (await markSent('copy')) { await navigator.clipboard.writeText(link); toast.success('Link copiado.'); } }}><Copy className="mr-1 h-4 w-4" />Copiar link</Button>
          <Button size="sm" onClick={async () => { const w = window.open('', '_blank'); if (await markSent('whatsapp')) { if (w) w.location.href = `https://wa.me/${(doc.client_phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`; } else w?.close(); }}><MessageCircle className="mr-1 h-4 w-4" />WhatsApp</Button>
          <Button size="sm" variant="outline" onClick={async () => { if (await markSent('email')) window.location.href = `mailto:${doc.client_email || ''}?subject=${encodeURIComponent(doc.title)}&body=${encodeURIComponent(msg)}`; }}><Mail className="mr-1 h-4 w-4" />E-mail</Button>
          <Button size="sm" variant="outline" onClick={() => setShowQr(!showQr)}><QrCode className="mr-1 h-4 w-4" />QR Code</Button>
          <Button size="sm" variant="ghost" onClick={() => window.open(link, '_blank')} disabled={!doc.approved_at}><ExternalLink className="mr-1 h-4 w-4" />Pré-visualizar</Button>
        </div>
        {qr && <img src={qr} alt="QR Code do link" className="h-40 w-40 rounded bg-background p-2" />}
        {doc.doc_type === 'proposal' && <Button size="sm" variant="secondary" onClick={() => onMakeContract(doc.id)}><FileSignature className="mr-1 h-4 w-4" />Gerar contrato a partir desta proposta</Button>}
      </section>
    </div>

    {doc.doc_type === 'contract' && <section className="space-y-3 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">3. Signatários e assinaturas</p>
      <div className="grid gap-2 md:grid-cols-2">{signers.map(s => <div key={s.id} className="flex items-center gap-3 rounded-lg border border-border p-2">
        {s.signature_image ? <img src={s.signature_image} alt="" className="h-10 w-24 rounded bg-background object-contain" /> : <div className="h-10 w-24 rounded bg-muted" />}
        <div className="min-w-0 flex-1 text-sm"><p className="truncate font-medium text-foreground">{s.order_index}. {s.name} <span className="text-xs text-muted-foreground">({s.party_role})</span></p>{s.signature_kind === 'certificate_a1' && <Badge variant="secondary">Certificado A1 autorizado</Badge>}{s.signature_kind === 'certificate_a1_client' && <Badge variant="secondary">Cliente assinou com A1</Badge>}<p className="text-xs text-muted-foreground">{s.status === 'signed' ? `Assinou em ${fmtDate(s.signed_at)} • IP ${s.ip_address || '—'}` : 'Pendente'}</p></div>
        {s.status !== 'signed' && <Button size="icon" variant="ghost" onClick={async () => { await supabase.from('ai_document_signers').delete().eq('id', s.id); load(); }}><Trash2 className="h-4 w-4" /></Button>}
      </div>)}</div>
      <div className="grid gap-2 sm:grid-cols-5"><Input placeholder="Nome" value={ns.name} onChange={e => setNs({ ...ns, name: e.target.value })} /><Input placeholder="CPF" value={ns.cpf} onChange={e => setNs({ ...ns, cpf: e.target.value })} /><Input placeholder="E-mail" value={ns.email} onChange={e => setNs({ ...ns, email: e.target.value })} />
        <Select value={ns.party_role} onValueChange={v => setNs({ ...ns, party_role: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="contratante">Contratante</SelectItem><SelectItem value="testemunha">Testemunha</SelectItem><SelectItem value="interveniente">Interveniente</SelectItem></SelectContent></Select>
        <div className="flex gap-2"><Input type="number" min={1} value={ns.order_index} onChange={e => setNs({ ...ns, order_index: Number(e.target.value) || 1 })} title="Ordem" /><Button size="icon" onClick={addSigner}><UserPlus className="h-4 w-4" /></Button></div></div>
      {!signers.some(s => s.party_role === 'contratado' && s.status === 'signed') && <div className="space-y-2 rounded-lg bg-muted/40 p-3">
        <p className="text-sm font-medium text-foreground">Assinar como contratado</p>
        <Select value={signMethod} onValueChange={v => { setSignMethod(v); setSigConsent(false); }}><SelectTrigger className="max-w-sm" aria-label="Método de assinatura da empresa"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="normal">Assinatura normal</SelectItem><SelectItem value="a1">Certificado digital A1</SelectItem></SelectContent></Select>
        {signMethod === 'a1' ? <div className="space-y-2">{certificates.length ? <><Select value={certId} onValueChange={setCertId}><SelectTrigger className="max-w-sm"><SelectValue placeholder="Escolha o certificado da empresa" /></SelectTrigger><SelectContent>{certificates.map(c => <SelectItem key={c.id} value={c.id} disabled={new Date(c.valid_until) <= new Date()}>{c.label} — {c.holder_name}</SelectItem>)}</SelectContent></Select><label className="flex items-start gap-2 text-xs text-foreground"><Checkbox checked={sigConsent} onCheckedChange={v => setSigConsent(v === true)} />Autorizo o certificado A1 neste contrato e no PDF final com todas as assinaturas.</label><Button size="sm" disabled={!certId || !sigConsent || !!busy || !doc.approved_at || !saved} onClick={adminSign}>{busy === 'sign' && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Autorizar assinatura A1</Button><p className="text-xs text-muted-foreground">O selo digital será aplicado no download final, após todas as partes assinarem. Adicione o cliente aos signatários antes de autorizar.</p></> : <p className="text-xs text-muted-foreground">Cadastre seu certificado em “Minhas assinaturas”.</p>}</div> : <>
        {sigs.length ? <><Select value={sigId} onValueChange={setSigId}><SelectTrigger className="max-w-sm"><SelectValue placeholder="Escolha uma assinatura salva" /></SelectTrigger><SelectContent>{sigs.map(s => <SelectItem key={s.id} value={s.id}>{s.label} — {s.holder_name}</SelectItem>)}</SelectContent></Select>
          <label className="flex items-start gap-2 text-xs text-foreground"><Checkbox checked={sigConsent} onCheckedChange={v => setSigConsent(!!v)} />Autorizo expressamente aplicar esta assinatura somente nesta versão do documento {doc.number}.</label>
          <Button size="sm" disabled={!sigId || !sigConsent || busy === 'sign' || !doc.approved_at} onClick={adminSign}>{busy === 'sign' && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Assinar minha parte</Button>{!doc.approved_at && <p className="text-xs text-muted-foreground">Aprove o documento primeiro.</p>}</>
          : <p className="text-xs text-muted-foreground">Cadastre uma assinatura em "Minhas assinaturas".</p>}</> }
      </div>}
    </section>}

    <section className="rounded-xl border border-border p-4">
      <p className="mb-3 font-semibold text-foreground">Linha do tempo</p>
      <div className="mb-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">{[['Enviado', fmtDate(doc.sent_at)], ['1ª visualização', fmtDate(doc.first_viewed_at)], ['Última visualização', fmtDate(doc.last_viewed_at)], ['Aberturas / visualizações', `${doc.open_count} / ${doc.view_count}`]].map(([l, v]) => <div key={l} className="rounded bg-muted/40 p-2"><p className="text-muted-foreground">{l}</p><p className="font-semibold text-foreground">{v}</p></div>)}</div>
      <ol className="space-y-2 border-l border-border pl-4">{events.filter(e => e.event_type !== 'ai_run').map(e => <li key={e.id} className="text-sm"><span className="font-medium text-foreground">{EVENT_LABEL[e.event_type] || e.event_type}</span><span className="ml-2 text-xs text-muted-foreground">{fmtDate(e.created_at)} {e.actor ? `• ${e.actor}` : ''} {e.metadata?.signer ? `• ${e.metadata.signer}` : ''} {e.metadata?.via ? `• via ${e.metadata.via}` : ''}</span></li>)}</ol>
      <p className="mt-2 text-xs text-muted-foreground">"Link acessado" = a página abriu. "Visualizado" = o conteúdo ficou na tela por pelo menos 5 segundos.</p>
    </section>
  </div>;
}
