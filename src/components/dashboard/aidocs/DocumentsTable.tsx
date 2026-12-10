import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { STATUS_LABEL, brl, fmtDate, type AiDoc } from '@/lib/aiDocuments';

export default function DocumentsTable({ docs, onOpen, signedOnly = false, onChanged }: { docs: AiDoc[]; onOpen: (id: string) => void; signedOnly?: boolean; onChanged?: () => void }) {
  const [q, setQ] = useState(''); const [type, setType] = useState('all'); const [status, setStatus] = useState(signedOnly ? 'sig' : 'all'); const [page, setPage] = useState(0);
  const rows = useMemo(() => docs.filter(d => (type === 'all' || d.doc_type === type) && (status === 'all' || (status === 'sig' ? d.doc_type === 'contract' && d.sent_at : d.status === status)) && (!q || `${d.number} ${d.title} ${d.client_company} ${d.client_name} ${d.client_email}`.toLowerCase().includes(q.toLowerCase()))), [docs, q, type, status]);
  const remove = async (d: AiDoc) => {
    if (!window.confirm(d.status === 'signed' ? `${d.number} já está assinado. Baixe o PDF antes: a exclusão apaga assinaturas e o PDF final. Excluir mesmo assim?` : `Excluir ${d.number}? Esta ação não pode ser desfeita.`)) return;
    const { error } = await supabase.from('ai_documents').delete().eq('id', d.id);
    if (error) return toast.error('Não foi possível excluir.'); toast.success('Documento excluído.'); onChanged?.();
  };
  const per = 20; const view = rows.slice(page * per, page * per + per);
  return <div className="space-y-3">
    <div className="flex flex-wrap gap-2"><Input className="max-w-xs" placeholder="Buscar por número, cliente, e-mail..." value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
      <Select value={type} onValueChange={setType}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os tipos</SelectItem><SelectItem value="proposal">Propostas</SelectItem><SelectItem value="contract">Contratos</SelectItem></SelectContent></Select>
      <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-52"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os status</SelectItem><SelectItem value="sig">Contratos enviados p/ assinatura</SelectItem>{Object.entries(STATUS_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select></div>
    <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full text-sm"><thead className="bg-muted/40 text-left text-xs text-muted-foreground"><tr>{['Número', 'Cliente', 'Tipo', 'Valor', 'Status', 'Criado', 'Visualizações', ''].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{view.map(d => <tr key={d.id} className="border-t border-border hover:bg-muted/30"><td className="p-2 font-medium text-foreground">{d.number}</td><td className="p-2">{d.client_company || d.client_name || '—'}</td><td className="p-2">{d.doc_type === 'proposal' ? 'Proposta' : 'Contrato'}</td><td className="p-2">{brl(d.amount)}</td><td className="p-2"><Badge variant="secondary">{STATUS_LABEL[d.status] || d.status}</Badge></td><td className="p-2 text-xs">{fmtDate(d.created_at)}</td><td className="p-2">{d.view_count}</td><td className="p-2"><div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => onOpen(d.id)}>Abrir / editar</Button><Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`Excluir ${d.number}`} onClick={() => remove(d)}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}
        {!view.length && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Nenhum documento encontrado.</td></tr>}</tbody></table></div>
    {rows.length > per && <div className="flex items-center gap-2 text-sm"><Button size="sm" variant="outline" disabled={!page} onClick={() => setPage(page - 1)}>Anterior</Button><span>{page + 1} de {Math.ceil(rows.length / per)}</span><Button size="sm" variant="outline" disabled={(page + 1) * per >= rows.length} onClick={() => setPage(page + 1)}>Próxima</Button></div>}
  </div>;
}
