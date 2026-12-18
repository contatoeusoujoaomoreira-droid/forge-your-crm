import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ClipboardPaste, Eye, FileCheck2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useLocalDraft } from '@/hooks/useLocalDraft';
import { buildGuidedContract, formatPastedContract, guidedDefaults, guidedSections, KIND_LABEL, parseMoney, type ContractKind } from '@/lib/contractBuilder';
import { createManualContract } from './api';
import DocContent from './DocContent';
import DraftBanner from './DraftBanner';

const REVIEW = 'Modelo de apoio: confira as cláusulas com seu advogado antes de aprovar e enviar.';
const PASTE_FIELDS: [string, string][] = [['title', 'Título do contrato'], ['contratante', 'Empresa / nome do contratante'], ['responsavel', 'Quem assina pelo contratante'], ['cpf', 'CPF de quem assina'], ['email', 'E-mail do contratante'], ['telefone', 'WhatsApp do contratante'], ['valor', 'Valor do contrato (R$)']];

/** Cola um contrato pronto: o texto é apenas organizado, sem IA e sem mudar as palavras. */
export function ContractPaste({ onCreated }: { onCreated: (id: string) => void }) {
  const { user } = useAuth();
  const [text, setText] = useState(''); const [meta, setMeta] = useState<Record<string, string>>({}); const [busy, setBusy] = useState(false);
  const draft = useLocalDraft(user ? `aidoc-contract-paste-draft:${user.id}` : null, { text, meta }, !!text.trim());
  const formatted = useMemo(() => formatPastedContract(text), [text]);
  const ready = text.trim().length >= 200;
  const restore = () => { const d = draft.pending!.data; setText(d.text || ''); setMeta(d.meta || {}); draft.dismiss(); toast.success('Rascunho recuperado.'); };
  const create = async () => {
    if (!ready) return toast.error('Cole o texto completo do contrato.');
    if (!meta.contratante?.trim() && !meta.responsavel?.trim()) return toast.error('Informe o contratante ou quem assina.');
    setBusy(true);
    try {
      const doc = await createManualContract(user!.id, user!.email, { title: meta.title?.trim() || `Contrato — ${meta.contratante || meta.responsavel}`, content: formatted.content,
        company: meta.contratante, signer: meta.responsavel, cpf: meta.cpf, email: meta.email, phone: meta.telefone, amount: parseMoney(meta.valor),
        note: 'Texto colado e organizado (sem IA)', warnings: ['Texto colado por você e apenas organizado em cláusulas, sem alterar as palavras. Confira a formatação antes de aprovar.'], form_data: { origin: 'paste', ...meta } });
      draft.clear(); toast.success('Contrato criado como rascunho.'); onCreated(doc.id);
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };
  return <div className="space-y-4">
    {draft.pending && <DraftBanner label={draft.pending.data.meta?.contratante || 'contrato colado'} at={draft.pending.at} onRestore={restore} onDiscard={draft.clear} />}
    <div><Label className="text-xs">Cole aqui o contrato completo</Label>
      <Textarea rows={12} value={text} onChange={e => setText(e.target.value)} placeholder="Cole o texto do contrato (Ctrl+V). O sistema só organiza títulos, cláusulas, parágrafos e listas — não muda nenhuma palavra e não usa IA." className="font-mono text-xs" />
      <p className="mt-1 text-xs text-muted-foreground">{ready ? `${formatted.clauses} cláusula(s)/título(s) identificados. Rascunho salvo automaticamente neste navegador.` : 'Cole pelo menos o texto principal do contrato para continuar.'}</p></div>
    {ready && <>
      <div className="grid gap-2 sm:grid-cols-2">{PASTE_FIELDS.map(([k, l]) => <div key={k} className={k === 'title' ? 'sm:col-span-2' : ''}><Label className="text-xs">{l}</Label>
        <Input value={meta[k] ?? ''} placeholder={k === 'title' ? formatted.title : ''} onChange={e => setMeta({ ...meta, [k]: e.target.value })} /></div>)}</div>
      <div className="rounded-xl border border-border p-4"><p className="mb-2 flex items-center gap-1 text-sm font-semibold text-foreground"><Eye className="h-4 w-4" />Como vai ficar</p>
        <div className="max-h-96 overflow-y-auto"><DocContent content={formatted.content} /></div></div>
      <Button onClick={create} disabled={busy}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <ClipboardPaste className="mr-1 h-4 w-4" />}Criar contrato com este texto</Button>
      <p className="text-xs text-muted-foreground">O contrato fica como RASCUNHO e você ainda pode editar o texto antes de aprovar.</p>
    </>}
  </div>;
}

/** Formulário guiado por tipo de contrato; o texto é montado na hora, sem IA. */
export function ContractGuided({ onCreated }: { onCreated: (id: string) => void }) {
  const { user } = useAuth();
  const [kind, setKind] = useState<ContractKind>('marketing'); const [values, setValues] = useState<Record<string, string>>(() => guidedDefaults('marketing'));
  const [touched, setTouched] = useState(false); const [preview, setPreview] = useState(false); const [busy, setBusy] = useState(false);
  const draft = useLocalDraft(user ? `aidoc-contract-guided-draft:${user.id}` : null, { kind, values }, touched);
  const built = useMemo(() => buildGuidedContract(kind, values), [kind, values]);
  useEffect(() => {
    if (!user) return;
    supabase.from('ai_document_settings').select('company_name,company_cnpj').eq('owner_id', user.id).maybeSingle().then(({ data }) => {
      if (data) setValues(v => ({ ...v, contratado: v.contratado || data.company_name || '', contratado_cnpj: v.contratado_cnpj || data.company_cnpj || '', contratado_email: v.contratado_email || user.email || '' }));
    });
  }, [user]);
  const pick = (k: ContractKind) => { setKind(k); setValues(v => ({ ...guidedDefaults(k), ...v })); };
  const set = (k: string, val: string) => { setTouched(true); setValues(v => ({ ...v, [k]: val })); };
  const restore = () => { const d = draft.pending!.data; setKind(d.kind || 'marketing'); setValues({ ...guidedDefaults(d.kind || 'marketing'), ...(d.values || {}) }); setTouched(true); draft.dismiss(); toast.success('Rascunho recuperado.'); };
  const create = async () => {
    if (!values.contratante?.trim() && !values.responsavel?.trim()) return toast.error('Informe o contratante ou quem assina.');
    setBusy(true);
    try {
      const doc = await createManualContract(user!.id, user!.email, { title: `Contrato — ${values.contratante || values.responsavel}`, content: built.content,
        company: values.contratante, signer: values.responsavel, cpf: values.cpf, email: values.email, phone: values.telefone, document: values.cnpj, amount: parseMoney(values.valor),
        service: KIND_LABEL[kind], note: `Formulário guiado: ${KIND_LABEL[kind]} (sem IA)`,
        warnings: [`Modelo usado: ${KIND_LABEL[kind]} (formulário guiado, sem IA).`, REVIEW, ...(built.missing.length ? [`Campos não preenchidos, marcados como [A DEFINIR]: ${built.missing.join('; ')}.`] : [])], form_data: { origin: 'guided', kind, ...values } });
      draft.clear(); toast.success('Contrato montado como rascunho.'); onCreated(doc.id);
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };
  return <div className="space-y-4">
    {draft.pending && <DraftBanner label={draft.pending.data.values?.contratante || KIND_LABEL[draft.pending.data.kind as ContractKind] || ''} at={draft.pending.at} onRestore={restore} onDiscard={draft.clear} />}
    <div><Label className="text-xs">Tipo de contrato</Label>
      <div className="mt-1 flex flex-wrap gap-2">{(Object.keys(KIND_LABEL) as ContractKind[]).map(k => <Button key={k} size="sm" variant={kind === k ? 'secondary' : 'outline'} onClick={() => pick(k)}>{KIND_LABEL[k]}</Button>)}</div></div>
    {guidedSections(kind).map(s => <div key={s.title} className="space-y-2 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">{s.title}</p>{s.hint && <p className="text-xs text-muted-foreground">{s.hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">{s.fields.map(f => <div key={f.key} className={f.wide ? 'sm:col-span-2' : ''}><Label htmlFor={`g-${f.key}`} className="text-xs">{f.label}</Label>
        {f.area ? <Textarea id={`g-${f.key}`} rows={3} value={values[f.key] ?? ''} onChange={e => set(f.key, e.target.value)} />
          : <Input id={`g-${f.key}`} value={values[f.key] ?? ''} onChange={e => set(f.key, e.target.value)} className={!values[f.key]?.trim() ? 'border-destructive/50' : ''} />}
        {f.hint && <p className="mt-0.5 text-xs text-muted-foreground">{f.hint}</p>}</div>)}</div></div>)}
    <p className="text-xs text-muted-foreground">{built.missing.length ? `${built.missing.length} campo(s) em branco entram no contrato como [A DEFINIR] em vermelho, para você completar depois. ` : 'Todos os campos preenchidos. '}{touched && 'Rascunho salvo automaticamente neste navegador. '}{REVIEW}</p>
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setPreview(p => !p)}><Eye className="mr-1 h-4 w-4" />{preview ? 'Ocultar prévia' : 'Ver prévia do contrato'}</Button>
      <Button onClick={create} disabled={busy}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <FileCheck2 className="mr-1 h-4 w-4" />}Montar contrato</Button></div>
    {preview && <div className="max-h-[32rem] overflow-y-auto rounded-xl border border-border p-4"><DocContent content={built.content} /></div>}
  </div>;
}
