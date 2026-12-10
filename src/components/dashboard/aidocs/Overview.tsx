import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Info } from 'lucide-react';
import { brl, documentAlerts, documentKpis, periodRange, type AiDoc, type PeriodKey } from '@/lib/aiDocuments';

const PERIODS: [PeriodKey, string][] = [['all', 'Todo o período'], ['today', 'Hoje'], ['7d', 'Últimos 7 dias'], ['30d', 'Últimos 30 dias'], ['90d', 'Últimos 90 dias'], ['month', 'Este mês'], ['lastmonth', 'Mês anterior'], ['year', 'Este ano'], ['custom', 'Personalizado']];
const h = (n: number | null) => (n == null ? '—' : n < 48 ? `${n} h` : `${Math.round(n / 24)} dias`);

export default function Overview({ docs, onOpen }: { docs: AiDoc[]; onOpen: (id: string) => void }) {
  const [period, setPeriod] = useState<PeriodKey>('30d'); const [custom, setCustom] = useState<{ from?: string; to?: string }>({});
  const [client, setClient] = useState('all'); const [service, setService] = useState('all');
  const filtered = useMemo(() => { const [a, b] = periodRange(period, new Date(), custom); return docs.filter(d => { const t = new Date(d.created_at); return (!a || t >= a) && (!b || t < b) && (client === 'all' || (d.client_company || d.client_name) === client) && (service === 'all' || d.service_type === service); }); }, [docs, period, custom, client, service]);
  const k = documentKpis(filtered); const alerts = documentAlerts(docs).slice(0, 12);
  const clients = [...new Set(docs.map(d => d.client_company || d.client_name).filter(Boolean))] as string[];
  const services = [...new Set(docs.map(d => d.service_type).filter(Boolean))] as string[];
  const byMonth = useMemo(() => { const m = new Map<string, any>(); filtered.forEach(d => { const key = d.created_at.slice(0, 7); const r = m.get(key) || { mes: key, propostas: 0, aprovadas: 0, contratos: 0, assinados: 0, valor: 0 }; if (d.doc_type === 'proposal') { r.propostas++; if (d.status === 'accepted') r.aprovadas++; } else { r.contratos++; if (d.status === 'signed') { r.assinados++; r.valor += Number(d.amount); } } m.set(key, r); }); return [...m.values()].sort((a, b) => a.mes.localeCompare(b.mes)); }, [filtered]);
  const funnel = [{ etapa: 'Enviadas', v: k.proposalsSent }, { etapa: 'Visualizadas', v: k.proposalsViewed }, { etapa: 'Aprovadas', v: k.proposalsAccepted }, { etapa: 'Viraram contrato', v: Math.round(k.conversionRate * k.proposalsSent / 100) }, { etapa: 'Assinados', v: k.contractsSigned }];
  const Card = ({ l, v, s }: { l: string; v: string | number; s?: string }) => <div className="rounded-xl border border-border bg-card p-3"><p className="text-xs text-muted-foreground">{l}</p><p className="text-xl font-bold text-foreground">{v}</p>{s && <p className="text-xs text-muted-foreground">{s}</p>}</div>;
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end gap-2">
      <Select value={period} onValueChange={v => setPeriod(v as PeriodKey)}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent>{PERIODS.map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select>
      {period === 'custom' && <><Input type="date" className="w-40" value={custom.from || ''} onChange={e => setCustom({ ...custom, from: e.target.value })} /><Input type="date" className="w-40" value={custom.to || ''} onChange={e => setCustom({ ...custom, to: e.target.value })} /></>}
      <Select value={client} onValueChange={setClient}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os clientes</SelectItem>{clients.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
      <Select value={service} onValueChange={setService}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Todos os serviços</SelectItem>{services.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
    </div>
    <div><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Propostas</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Card l="Criadas" v={k.proposalsCreated} /><Card l="Enviadas" v={k.proposalsSent} /><Card l="Visualizadas" v={k.proposalsViewed} s={`${k.proposalsNotViewed} não visualizadas`} /><Card l="Em negociação" v={k.proposalsNegotiation} /><Card l="Aprovadas / Recusadas" v={`${k.proposalsAccepted} / ${k.proposalsRefused}`} /><Card l="Expiradas" v={k.proposalsExpired} />
      <Card l="Taxa de visualização" v={`${k.viewRate}%`} /><Card l="Taxa de aprovação" v={`${k.approvalRate}%`} /><Card l="Conversão em contrato" v={`${k.conversionRate}%`} /><Card l="Ticket médio" v={brl(k.ticket)} /><Card l="Até 1ª visualização" v={h(k.hoursToFirstView)} /><Card l="Até aprovação" v={h(k.hoursToApproval)} />
    </div></div>
    <div><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Contratos</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <Card l="Gerados" v={k.contractsCreated} /><Card l="Enviados" v={k.contractsSent} /><Card l="Aguardando assinatura" v={k.contractsPending} /><Card l="Parcialmente assinados" v={k.contractsPartial} /><Card l="Totalmente assinados" v={k.contractsSigned} /><Card l="Cancelados / Expirados" v={`${k.contractsCancelled} / ${k.contractsExpired}`} />
      <Card l="Taxa de assinatura" v={`${k.signRate}%`} /><Card l="Tempo até assinatura" v={h(k.hoursToSign)} />
    </div></div>
    <div><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Valores documentados</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <Card l="Em propostas enviadas" v={brl(k.proposalsSentValue)} /><Card l="Aprovado comercialmente" v={brl(k.proposalsAcceptedValue)} /><Card l="Convertido em contratos" v={brl(k.convertedValue)} /><Card l="Efetivamente contratado" v={brl(k.signedValue)} s="contratos assinados" /><Card l="Pendente de assinatura" v={brl(k.pendingValue)} />
    </div><p className="mt-1 text-xs text-muted-foreground">Valores dos documentos — não representam dinheiro recebido.</p></div>
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="h-64 rounded-xl border border-border p-3"><p className="text-sm font-semibold text-foreground">Evolução por mês</p><ResponsiveContainer width="100%" height="90%"><BarChart data={byMonth}><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="mes" fontSize={11} /><YAxis fontSize={11} allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="propostas" fill="hsl(var(--primary))" /><Bar dataKey="aprovadas" fill="hsl(var(--accent))" /><Bar dataKey="assinados" fill="hsl(var(--muted-foreground))" /></BarChart></ResponsiveContainer></div>
      <div className="h-64 rounded-xl border border-border p-3"><p className="text-sm font-semibold text-foreground">Funil comercial</p><ResponsiveContainer width="100%" height="90%"><BarChart data={funnel} layout="vertical"><XAxis type="number" fontSize={11} allowDecimals={false} /><YAxis type="category" dataKey="etapa" width={110} fontSize={11} /><Tooltip /><Bar dataKey="v" name="Documentos" fill="hsl(var(--primary))" /></BarChart></ResponsiveContainer></div>
    </div>
    <div className="rounded-xl border border-border p-3"><p className="mb-2 text-sm font-semibold text-foreground">Alertas</p>{alerts.length ? <ul className="space-y-1">{alerts.map((a, i) => <li key={i}><button className="flex items-center gap-2 text-left text-sm text-foreground hover:underline" onClick={() => onOpen(a.id)}>{a.level === 'info' ? <Info className="h-4 w-4 text-primary" /> : <AlertTriangle className="h-4 w-4 text-destructive" />}{a.text}</button></li>)}</ul> : <p className="text-sm text-muted-foreground">Nenhum alerta no momento.</p>}</div>
  </div>;
}
