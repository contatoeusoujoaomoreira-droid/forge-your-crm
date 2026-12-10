import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { BUILTIN_TEMPLATES, fmtDate } from '@/lib/aiDocuments';

export default function AiDocSettings() {
  const { user } = useAuth(); const [s, setS] = useState<any>({ enabled: true, tone: 'profissional', global_instructions: '', monthly_limit: 300, whatsapp_message: 'Olá, [nome]. Preparei seu documento. Você pode visualizar todos os detalhes pelo link abaixo:\n\n[link]', primary_color: '#572296' });
  const [tpls, setTpls] = useState<any[]>([]); const [t, setT] = useState({ name: '', category: 'servicos', body: '' }); const [runs, setRuns] = useState<any[]>([]);
  const load = () => { supabase.from('ai_contract_templates').select('*').order('created_at').then(({ data }) => setTpls(data || [])); };
  useEffect(() => { supabase.from('ai_document_settings').select('*').maybeSingle().then(({ data }) => data && setS(data)); load();
    supabase.from('ai_document_events').select('created_at,actor,metadata').eq('event_type', 'ai_run').order('created_at', { ascending: false }).limit(20).then(({ data }) => setRuns(data || [])); }, []);
  const save = async () => { const { error } = await supabase.from('ai_document_settings').upsert({ ...s, owner_id: user!.id, updated_at: new Date().toISOString() }); error ? toast.error('Não foi possível salvar.') : toast.success('Configurações salvas.'); };
  return <div className="grid gap-4 lg:grid-cols-2">
    <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">IA e identidade</p>
      <label className="flex items-center gap-2 text-sm text-foreground"><Switch checked={s.enabled} onCheckedChange={v => setS({ ...s, enabled: v })} />IA de propostas e contratos ativa</label>
      <p className="text-xs text-muted-foreground">Provedor: Lovable AI (sem chave para gerenciar; o processamento acontece só no servidor).</p>
      <div className="grid gap-2 sm:grid-cols-2"><div><Label className="text-xs">Tom de linguagem</Label><Select value={s.tone} onValueChange={v => setS({ ...s, tone: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{['profissional', 'formal', 'consultivo e persuasivo', 'simples e direto'].map(x => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></div>
        <div><Label className="text-xs">Limite de ajustes com IA por mês</Label><Input type="number" min={1} value={s.monthly_limit} onChange={e => setS({ ...s, monthly_limit: Number(e.target.value) || 1 })} /></div>
        <div><Label className="text-xs">Nome da sua empresa (cabeçalho)</Label><Input value={s.company_name || ''} onChange={e => setS({ ...s, company_name: e.target.value })} /></div>
        <div><Label className="text-xs">Cor do documento</Label><Input type="color" value={s.primary_color || '#572296'} onChange={e => setS({ ...s, primary_color: e.target.value })} /></div></div>
      <div><Label className="text-xs">Instruções globais para a IA</Label><Textarea rows={4} value={s.global_instructions} onChange={e => setS({ ...s, global_instructions: e.target.value })} placeholder="Ex.: sempre citar foro de Chapecó/SC; usar multa de 2% por atraso..." /></div>
      <div><Label className="text-xs">Mensagem padrão do WhatsApp ([nome] e [link])</Label><Textarea rows={3} value={s.whatsapp_message} onChange={e => setS({ ...s, whatsapp_message: e.target.value })} /></div>
      <Button onClick={save}>Salvar configurações</Button>
      <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Histórico de execuções da IA</summary>{runs.map((r, i) => <p key={i}>{fmtDate(r.created_at)} — {r.actor} — {r.metadata?.kind}</p>)}</details>
    </div>
    <div className="space-y-3 rounded-xl border border-border p-4">
      <p className="font-semibold text-foreground">Modelos de contrato</p>
      <p className="text-xs text-muted-foreground">Modelos prontos: {BUILTIN_TEMPLATES.map(x => x.name).join(', ')}. Cadastre os seus para a IA usar como base jurídica.</p>
      {tpls.map(x => <div key={x.id} className="flex items-center gap-2 rounded border border-border p-2 text-sm"><span className="flex-1 text-foreground">{x.name} <span className="text-xs text-muted-foreground">({x.category})</span></span><Switch checked={x.is_active} onCheckedChange={async v => { await supabase.from('ai_contract_templates').update({ is_active: v }).eq('id', x.id); load(); }} /><Button size="icon" variant="ghost" onClick={async () => { await supabase.from('ai_contract_templates').delete().eq('id', x.id); load(); }}><Trash2 className="h-4 w-4" /></Button></div>)}
      <Input placeholder="Nome do modelo" value={t.name} onChange={e => setT({ ...t, name: e.target.value })} />
      <Select value={t.category} onValueChange={v => setT({ ...t, category: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="servicos">Serviços</SelectItem><SelectItem value="fornecimento">Fornecimento</SelectItem><SelectItem value="saas">Software/SaaS</SelectItem><SelectItem value="outro">Outro</SelectItem></SelectContent></Select>
      <Textarea rows={8} placeholder="Cole aqui o texto do seu modelo de contrato" value={t.body} onChange={e => setT({ ...t, body: e.target.value })} />
      <Button variant="secondary" onClick={async () => { if (!t.name || t.body.length < 50) return toast.error('Informe nome e texto do modelo.'); await supabase.from('ai_contract_templates').insert({ ...t, owner_id: user!.id }); setT({ name: '', category: 'servicos', body: '' }); load(); toast.success('Modelo salvo.'); }}>Adicionar modelo</Button>
    </div>
  </div>;
}
