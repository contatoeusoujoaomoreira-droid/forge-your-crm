export type AiDoc = {
  id: string; doc_type: 'proposal' | 'contract'; number: string; title: string; status: string; slug: string;
  access_token: string; link_active: boolean; expires_at: string | null; max_views: number | null;
  client_name: string | null; client_company: string | null; client_email: string | null; client_phone: string | null;
  amount: number; service_type: string | null; content: string; created_at: string; sent_at: string | null;
  first_viewed_at: string | null; last_viewed_at: string | null; view_count: number; open_count: number;
  approved_at: string | null; decided_at: string | null; signed_at: string | null; source_proposal_id: string | null;
  ai_warnings: any; versions: any; branding: any; previous_slugs: string[]; content_hash: string | null; form_data: any;
};

export const STATUS_LABEL: Record<string, string> = {
  draft: 'Rascunho', approved: 'Aprovado internamente', sent: 'Enviado', viewed: 'Visualizado', accepted: 'Proposta aprovada',
  refused: 'Proposta recusada', partially_signed: 'Parcialmente assinado', signed: 'Totalmente assinado', expired: 'Expirado', cancelled: 'Cancelado',
};
const SENT = ['sent', 'viewed', 'accepted', 'refused', 'partially_signed', 'signed', 'expired'];

export const isExpired = (d: Pick<AiDoc, 'expires_at' | 'status'>, now = new Date()) =>
  d.status === 'expired' || (!!d.expires_at && new Date(d.expires_at) < now && !['signed', 'accepted', 'refused', 'cancelled'].includes(d.status));

export function slugify(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'documento';
}
export const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : 0);
const avgHours = (pairs: [string | null, string | null][]) => {
  const v = pairs.filter(([a, b]) => a && b).map(([a, b]) => (new Date(b!).getTime() - new Date(a!).getTime()) / 3_600_000).filter(n => n >= 0);
  return v.length ? Math.round((v.reduce((s, n) => s + n, 0) / v.length) * 10) / 10 : null;
};

/** KPIs com as fórmulas do documento: cada documento conta uma única vez. */
export function documentKpis(docs: AiDoc[], now = new Date()) {
  const p = docs.filter(d => d.doc_type === 'proposal');
  const c = docs.filter(d => d.doc_type === 'contract');
  const pSent = p.filter(d => d.sent_at || SENT.includes(d.status));
  const pViewed = pSent.filter(d => d.first_viewed_at);
  const pAccepted = p.filter(d => d.status === 'accepted');
  const pRefused = p.filter(d => d.status === 'refused');
  const converted = new Set(c.map(d => d.source_proposal_id).filter(Boolean));
  const pConverted = pSent.filter(d => converted.has(d.id));
  const cSent = c.filter(d => d.sent_at || SENT.includes(d.status));
  const cSigned = c.filter(d => d.status === 'signed');
  const cPending = cSent.filter(d => ['sent', 'viewed', 'partially_signed'].includes(d.status) && !isExpired(d, now));
  const sum = (a: AiDoc[]) => a.reduce((s, d) => s + Number(d.amount || 0), 0);
  return {
    proposalsCreated: p.length, proposalsSent: pSent.length, proposalsViewed: pViewed.length,
    proposalsNotViewed: pSent.length - pViewed.length, proposalsAccepted: pAccepted.length, proposalsRefused: pRefused.length,
    proposalsExpired: p.filter(d => isExpired(d, now)).length,
    proposalsNegotiation: pSent.filter(d => ['sent', 'viewed'].includes(d.status) && !isExpired(d, now)).length,
    viewRate: pct(pViewed.length, pSent.length),
    approvalRate: pct(pAccepted.length, pAccepted.length + pRefused.length),
    conversionRate: pct(pConverted.length, pSent.length),
    proposalsSentValue: sum(pSent), proposalsAcceptedValue: sum(pAccepted),
    ticket: pAccepted.length ? sum(pAccepted) / pAccepted.length : 0,
    hoursToFirstView: avgHours(pSent.map(d => [d.sent_at, d.first_viewed_at])),
    hoursToApproval: avgHours(pAccepted.map(d => [d.sent_at, d.decided_at])),
    contractsCreated: c.length, contractsSent: cSent.length, contractsViewed: cSent.filter(d => d.first_viewed_at).length,
    contractsPending: cPending.length, contractsPartial: c.filter(d => d.status === 'partially_signed').length,
    contractsSigned: cSigned.length, contractsCancelled: c.filter(d => d.status === 'cancelled').length,
    contractsExpired: c.filter(d => isExpired(d, now)).length,
    signRate: pct(cSigned.length, cSent.length),
    hoursToSign: avgHours(cSigned.map(d => [d.sent_at, d.signed_at])),
    signedValue: sum(cSigned), pendingValue: sum(cPending), convertedValue: sum(c),
  };
}

export type PeriodKey = 'today' | '7d' | '30d' | '90d' | 'month' | 'lastmonth' | 'year' | 'custom' | 'all';
export function periodRange(k: PeriodKey, now = new Date(), custom?: { from?: string; to?: string }): [Date | null, Date | null] {
  const d = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const today = d(now); const end = new Date(today.getTime() + 86_400_000);
  switch (k) {
    case 'today': return [today, end];
    case '7d': return [new Date(today.getTime() - 6 * 86_400_000), end];
    case '30d': return [new Date(today.getTime() - 29 * 86_400_000), end];
    case '90d': return [new Date(today.getTime() - 89 * 86_400_000), end];
    case 'month': return [new Date(now.getFullYear(), now.getMonth(), 1), end];
    case 'lastmonth': return [new Date(now.getFullYear(), now.getMonth() - 1, 1), new Date(now.getFullYear(), now.getMonth(), 1)];
    case 'year': return [new Date(now.getFullYear(), 0, 1), end];
    case 'custom': return [custom?.from ? new Date(custom.from + 'T00:00:00') : null, custom?.to ? new Date(new Date(custom.to + 'T00:00:00').getTime() + 86_400_000) : null];
    default: return [null, null];
  }
}

/** Alertas inteligentes apenas com dados observados. */
export function documentAlerts(docs: AiDoc[], now = new Date()) {
  const out: { id: string; level: 'warn' | 'info' | 'danger'; text: string }[] = [];
  const h = (s: string | null) => (s ? (now.getTime() - new Date(s).getTime()) / 3_600_000 : 0);
  for (const d of docs) {
    const who = d.client_company || d.client_name || d.number;
    if (isExpired(d, now)) { out.push({ id: d.id, level: 'danger', text: `${d.number} (${who}) expirou.` }); continue; }
    if (d.expires_at && ['sent', 'viewed', 'partially_signed'].includes(d.status) && new Date(d.expires_at).getTime() - now.getTime() < 3 * 86_400_000)
      out.push({ id: d.id, level: 'warn', text: `${d.number} (${who}) vence em breve.` });
    if (d.status === 'sent' && !d.first_viewed_at && h(d.sent_at) > 24) out.push({ id: d.id, level: 'warn', text: `${d.number} enviado há mais de 24h e ainda não visualizado.` });
    if (d.doc_type === 'proposal' && d.status === 'viewed') out.push({ id: d.id, level: 'info', text: `${who} visualizou a proposta ${d.number}, mas ainda não decidiu.` });
    if (d.view_count >= 3 && ['viewed', 'sent'].includes(d.status)) out.push({ id: d.id, level: 'info', text: `${who} visualizou ${d.view_count} vezes ${d.number}.` });
    if (d.status === 'partially_signed') out.push({ id: d.id, level: 'warn', text: `${d.number}: assinatura pendente de uma das partes.` });
    if (d.doc_type === 'contract' && ['sent', 'viewed'].includes(d.status)) out.push({ id: d.id, level: 'info', text: `${d.number} aguardando assinatura de ${who}.` });
  }
  return out;
}

export const brl = (n: number) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const fmtDate = (s?: string | null) => (s ? new Date(s).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—');
export const publicPath = (d: Pick<AiDoc, 'doc_type' | 'slug' | 'access_token'>) => `/${d.doc_type === 'proposal' ? 'p' : 'c'}/${d.slug}?t=${d.access_token}`;
export const docNumber = (type: 'proposal' | 'contract', seq: number, now = new Date()) => `${type === 'proposal' ? 'PROP' : 'CONT'}-${now.getFullYear()}-${String(seq).padStart(4, '0')}`;

export const BUILTIN_TEMPLATES = [
  { id: 'builtin-servicos', name: 'Prestação de serviços', category: 'servicos', body: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS
1. PARTES: CONTRATANTE {{contratante}}, CNPJ/CPF {{documento}}, representada por {{responsavel}}; CONTRATADA {{contratado}}, CNPJ {{contratado_cnpj}}.
2. OBJETO: prestação dos serviços descritos no escopo.
3. ESCOPO E ENTREGÁVEIS.
4. PRAZOS E CRONOGRAMA.
5. PREÇO E CONDIÇÕES DE PAGAMENTO; multa e juros por atraso.
6. OBRIGAÇÕES DA CONTRATADA.
7. OBRIGAÇÕES DA CONTRATANTE.
8. CONFIDENCIALIDADE E PROTEÇÃO DE DADOS (LGPD).
9. PROPRIEDADE INTELECTUAL.
10. VIGÊNCIA, RESCISÃO E PENALIDADES.
11. DISPOSIÇÕES GERAIS E FORO.
ASSINATURAS.` },
  { id: 'builtin-fornecimento', name: 'Fornecimento de produtos', category: 'fornecimento', body: `CONTRATO DE FORNECIMENTO DE PRODUTOS
1. PARTES. 2. OBJETO E ESPECIFICAÇÃO DOS PRODUTOS. 3. QUANTIDADES, PEDIDOS E ENTREGA. 4. PREÇO, REAJUSTE E PAGAMENTO. 5. QUALIDADE, GARANTIA E TROCAS. 6. TRANSPORTE E RISCOS. 7. OBRIGAÇÕES DAS PARTES. 8. VIGÊNCIA E RESCISÃO. 9. LGPD E CONFIDENCIALIDADE. 10. FORO. ASSINATURAS.` },
  { id: 'builtin-saas', name: 'Licença de software / SaaS', category: 'saas', body: `CONTRATO DE LICENÇA DE USO DE SOFTWARE (SaaS)
1. PARTES. 2. OBJETO E PLANO CONTRATADO. 3. IMPLANTAÇÃO E SUPORTE (SLA). 4. MENSALIDADE, REAJUSTE E INADIMPLÊNCIA. 5. LIMITES DE USO. 6. DADOS, LGPD E SEGURANÇA. 7. PROPRIEDADE INTELECTUAL. 8. VIGÊNCIA, CANCELAMENTO E FIDELIDADE. 9. LIMITAÇÃO DE RESPONSABILIDADE. 10. FORO. ASSINATURAS.` },
];

/** O texto só pode ser reaberto enquanto apenas a própria empresa (contratado) assinou. */
export const canReopenForEdit = (status: string, signers: { status: string; party_role: string }[]) =>
  status !== 'signed' && signers.some(s => s.status === 'signed' && s.party_role === 'contratado') && !signers.some(s => s.status === 'signed' && s.party_role !== 'contratado');
