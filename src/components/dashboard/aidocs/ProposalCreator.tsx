import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { aiCall, createDoc } from './api';
import { useLocalDraft } from '@/hooks/useLocalDraft';
import DraftBanner from './DraftBanner';

const FIELDS: [string, string, boolean?][] = [
  ['Empresa contratante', 'client_company'], ['CNPJ', 'cnpj'], ['Responsável', 'client_name'], ['CPF do responsável', 'cpf'],
  ['E-mail', 'client_email'], ['Telefone/WhatsApp', 'client_phone'], ['Endereço', 'address'], ['Empresa prestadora', 'provider'],
  ['CNPJ da prestadora', 'provider_cnpj'], ['Serviço ou produto', 'service_type'], ['Valor total (R$)', 'amount'], ['Condições de pagamento', 'payment'],
  ['Prazos', 'deadlines'], ['Validade da proposta', 'validity'], ['Descrição da solução', 'solution', true], ['Entregáveis', 'deliverables', true],
  ['Garantias e condições comerciais', 'guarantees', true], ['Observações', 'notes', true],
];

export default function ProposalCreator({ onCreated }: { onCreated: (id: string) => void }) {
  const { user } = useAuth();
  const [f, setF] = useState<Record<string, string>>({}); const [briefing, setBriefing] = useState(''); const [busy, setBusy] = useState(false);
  const draft = useLocalDraft(user ? `aidoc-proposal-draft:${user.id}` : null, { f, briefing }, !!briefing.trim() || Object.values(f).some(v => String(v).trim()));
  const restore = () => { const d = draft.pending!.data; setF(d.f || {}); setBriefing(d.briefing || ''); draft.dismiss(); toast.success('Rascunho recuperado.'); };
  const run = async () => {
    if (!briefing.trim() && !f.service_type) return toast.error('Informe o serviço ou escreva um briefing.');
    setBusy(true);
    try {
      const fields = Object.fromEntries(FIELDS.map(([l, k]) => [l, f[k] || '']));
      const r = await aiCall<{ content: string; warnings: string[] }>('generate_proposal', { fields, briefing });
      const doc = await createDoc(user!.id, user!.email, { doc_type: 'proposal', title: `Proposta comercial — ${f.client_company || f.client_name || f.service_type || 'Cliente'}`,
        client_company: f.client_company || null, client_name: f.client_name || null, client_email: f.client_email || null, client_phone: f.client_phone || null,
        client_document: f.cnpj || null, service_type: f.service_type || null, amount: Number(String(f.amount || '0').replace(/\./g, '').replace(',', '.')) || 0,
        content: r.content, ai_warnings: r.warnings, form_data: { ...f, briefing } });
      draft.clear(); toast.success('Proposta gerada como rascunho.'); onCreated(doc.id);
    } catch (e: any) { toast.error(e.message); }
    setBusy(false);
  };
  return <div className="space-y-4">
    {draft.pending && <DraftBanner label={draft.pending.data.f?.client_company || draft.pending.data.f?.client_name || ''} at={draft.pending.at} onRestore={restore} onDiscard={draft.clear} />}
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {FIELDS.map(([l, k, long]) => <div key={k} className={long ? 'sm:col-span-2 lg:col-span-3' : ''}><Label className="text-xs">{l}</Label>
        {long ? <Textarea rows={2} value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} /> : <Input value={f[k] || ''} onChange={e => setF({ ...f, [k]: e.target.value })} />}</div>)}
    </div>
    <div><Label className="text-xs">Briefing livre (a IA organiza tudo)</Label><Textarea rows={5} value={briefing} onChange={e => setBriefing(e.target.value)} placeholder="Ex.: cliente quer gestão de tráfego por 6 meses, R$ 2.500/mês, início em março..." /></div>
    <p className="text-xs text-muted-foreground">A IA não inventa valores, prazos ou garantias: o que faltar aparece marcado como [A DEFINIR] para você completar.</p>
    <Button onClick={run} disabled={busy}>{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}Gerar proposta com IA</Button>
  </div>;
}
