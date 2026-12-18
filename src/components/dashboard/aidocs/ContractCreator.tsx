import { useEffect, useState } from 'react';
import mammoth from 'mammoth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileUp, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { BUILTIN_TEMPLATES } from '@/lib/aiDocuments';
import { aiCall, createDoc, fileToBase64 } from './api';
import { useLocalDraft } from '@/hooks/useLocalDraft';
import DraftBanner from './DraftBanner';
import { ContractGuided, ContractPaste } from './ContractManual';

const LABELS: Record<string, string> = { contratante: 'Contratante', cnpj: 'CNPJ/CPF do contratante', responsavel: 'Responsável', cpf: 'CPF do responsável', email: 'E-mail', telefone: 'Telefone', endereco: 'Endereço', contratado: 'Contratado', contratado_cnpj: 'CNPJ do contratado', servico: 'Serviço/produto', escopo: 'Escopo', entregaveis: 'Entregáveis', valor_total: 'Valor total (R$)', pagamento: 'Pagamento', prazos: 'Prazos', obrigacoes: 'Obrigações', clausulas: 'Cláusulas comerciais' };

export default function ContractCreator({ onCreated, presetProposal }: { onCreated: (id: string) => void; presetProposal?: string | null }) {
  const { user } = useAuth();
  const [mode, setMode] = useState<'proposal' | 'file' | 'paste' | 'guided'>(presetProposal ? 'proposal' : 'paste');
  const [proposals, setProposals] = useState<any[]>([]); const [templates, setTemplates] = useState<any[]>(BUILTIN_TEMPLATES);
  const [proposalId, setProposalId] = useState(presetProposal || ''); const [templateId, setTemplateId] = useState('auto');
  const [source, setSource] = useState(''); const [data, setData] = useState<Record<string, any> | null>(null); const [busy, setBusy] = useState('');
  const draftValue = { mode, proposalId, templateId, source, data };
  const draft = useLocalDraft(user ? `aidoc-contract-draft:${user.id}` : null, draftValue, !!data);
  const restore = () => { const d = draft.pending!.data; setMode(d.mode === 'file' ? 'file' : 'proposal'); setProposalId(d.proposalId || ''); setTemplateId(d.templateId || 'auto'); setSource(d.source || ''); setData(d.data); draft.dismiss(); toast.success('Rascunho recuperado.'); };
  useEffect(() => {
    supabase.from('ai_documents').select('id,number,title,content,client_company,client_name,amount').eq('doc_type', 'proposal').order('created_at', { ascending: false }).limit(200).then(({ data }) => setProposals(data || []));
    supabase.from('ai_contract_templates').select('*').eq('is_active', true).then(({ data }) => setTemplates([...(data || []), ...BUILTIN_TEMPLATES]));
  }, []);
  useEffect(() => { if (presetProposal) setProposalId(presetProposal); }, [presetProposal]);

  const readText = async (text?: string, file?: File) => {
    setBusy('read');
    try {
      let body: any = { text };
      if (file) {
        if (file.size > 10 * 1024 * 1024) throw new Error('Arquivo acima de 10 MB.');
        if (/\.docx$/i.test(file.name)) body = { text: (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value };
        else if (/\.txt$/i.test(file.name)) body = { text: await file.text() };
        else if (/\.pdf$/i.test(file.name)) body = { file_base64: await fileToBase64(file), mime: 'application/pdf' };
        else throw new Error('Use PDF, DOCX ou TXT. Arquivos .doc antigos: salve como DOCX ou PDF.');
      }
      const r = await aiCall<{ text: string; extracted: any }>('extract', body);
      setSource(r.text); setData(r.extracted); toast.success('Dados extraídos. Confira e corrija antes de gerar.');
    } catch (e: any) { toast.error(e.message); }
    setBusy('');
  };
  const pickTemplate = () => {
    if (templateId !== 'auto') return templates.find(t => t.id === templateId) || templates[0];
    const s = `${data?.servico || ''} ${source}`.toLowerCase();
    return templates.find(t => (/software|saas|licen|sistema|plataforma/.test(s) && t.category === 'saas') || (/produto|fornec|mercador|entrega de itens/.test(s) && t.category === 'fornecimento')) || templates.find(t => t.category === 'servicos') || templates[0];
  };
  const generate = async () => {
    if (!data) return;
    setBusy('gen');
    try {
      const t = pickTemplate(); const prop = proposals.find(p => p.id === proposalId);
      const r = await aiCall<{ content: string; warnings: string[] }>('generate_contract', { source_text: source, template_body: t.body, template_name: t.name, extracted: data });
      const doc = await createDoc(user!.id, user!.email, { doc_type: 'contract', title: `Contrato — ${data.contratante || prop?.client_company || 'Cliente'}`,
        client_company: data.contratante || prop?.client_company || null, client_name: data.responsavel || prop?.client_name || null, client_email: data.email || null,
        client_phone: data.telefone || null, client_document: data.cnpj || null, service_type: data.servico || null, amount: Number(data.valor_total) || Number(prop?.amount) || 0,
        content: r.content, ai_warnings: [`Modelo usado: ${t.name}`, ...r.warnings], source_proposal_id: mode === 'proposal' ? proposalId || null : null,
        template_id: String(t.id).startsWith('builtin') ? null : t.id, form_data: data });
      if (data.responsavel || data.contratante) await supabase.from('ai_document_signers').insert({ document_id: doc.id, owner_id: user!.id, party_role: 'contratante', name: data.responsavel || data.contratante, cpf: data.cpf || null, email: data.email || null, order_index: 1 } as any);
      draft.clear(); toast.success('Contrato gerado como rascunho.'); onCreated(doc.id);
    } catch (e: any) { toast.error(e.message); }
    setBusy('');
  };
  return <div className="space-y-4">
    {draft.pending && <DraftBanner label={draft.pending.data.data?.contratante || draft.pending.data.data?.responsavel || ''} at={draft.pending.at} onRestore={restore} onDiscard={draft.clear} />}
    {data && <p className="text-xs text-muted-foreground">Rascunho salvo automaticamente neste navegador.</p>}
    <div className="flex flex-wrap gap-2"><Button variant={mode === 'paste' ? 'default' : 'outline'} size="sm" onClick={() => setMode('paste')}>Colar contrato pronto</Button><Button variant={mode === 'guided' ? 'default' : 'outline'} size="sm" onClick={() => setMode('guided')}>Preencher formulário guiado</Button><Button variant={mode === 'proposal' ? 'default' : 'outline'} size="sm" onClick={() => setMode('proposal')}>A partir de proposta (IA)</Button><Button variant={mode === 'file' ? 'default' : 'outline'} size="sm" onClick={() => setMode('file')}>Importar arquivo (IA)</Button></div>
    {mode === 'paste' ? <ContractPaste onCreated={onCreated} /> : mode === 'guided' ? <ContractGuided onCreated={onCreated} /> : mode === 'proposal' ? <div className="flex flex-wrap items-end gap-2"><div className="min-w-64 flex-1"><Label className="text-xs">Proposta</Label>
      <Select value={proposalId} onValueChange={setProposalId}><SelectTrigger><SelectValue placeholder="Escolha a proposta" /></SelectTrigger><SelectContent>{proposals.map(p => <SelectItem key={p.id} value={p.id}>{p.number} — {p.client_company || p.client_name || p.title}</SelectItem>)}</SelectContent></Select></div>
      <Button variant="secondary" disabled={!proposals.some(p => p.id === proposalId) || !!busy} onClick={() => readText(proposals.find(p => p.id === proposalId)?.content)}>{busy === 'read' && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Ler proposta</Button></div>
    : <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) readText(undefined, f); }} className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground hover:border-primary">
      {busy === 'read' ? <Loader2 className="h-8 w-8 animate-spin text-primary" /> : <FileUp className="h-8 w-8 text-primary" />}Arraste ou clique para enviar PDF (inclusive digitalizado), DOCX ou TXT
      <input type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) readText(undefined, f); e.target.value = ''; }} /></label>}

    {data && (mode === 'proposal' || mode === 'file') && <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">Confira os dados extraídos</p>
      <div className="grid gap-2 sm:grid-cols-2">{Object.keys(LABELS).map(k => <div key={k} className={['escopo', 'obrigacoes', 'clausulas', 'entregaveis'].includes(k) ? 'sm:col-span-2' : ''}><Label className="text-xs">{LABELS[k]}</Label>
        {['escopo', 'obrigacoes', 'clausulas', 'entregaveis'].includes(k) ? <Textarea rows={2} value={data[k] ?? ''} onChange={e => setData({ ...data, [k]: e.target.value })} /> : <Input value={data[k] ?? ''} onChange={e => setData({ ...data, [k]: k === 'valor_total' ? Number(e.target.value.replace(',', '.')) || 0 : e.target.value })} className={!data[k] ? 'border-destructive/50' : ''} />}</div>)}</div>
      <div className="flex flex-wrap items-end gap-2"><div className="min-w-64"><Label className="text-xs">Modelo de contrato</Label>
        <Select value={templateId} onValueChange={setTemplateId}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="auto">Escolha automática (mais adequado)</SelectItem>{templates.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent></Select></div>
        <Button onClick={generate} disabled={!!busy}>{busy === 'gen' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}Gerar contrato com IA</Button></div>
      <p className="text-xs text-muted-foreground">O contrato fica como RASCUNHO até você aprovar. Campos em vermelho estão vazios.</p>
    </div>}
  </div>;
}
