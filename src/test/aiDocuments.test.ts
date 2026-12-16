import { describe, it, expect } from 'vitest';
import { canReopenForEdit, documentKpis, slugify, periodRange, isExpired, type AiDoc } from '@/lib/aiDocuments';

const base = (o: Partial<AiDoc>): AiDoc => ({ id: Math.random().toString(), doc_type: 'proposal', number: 'X', title: '', status: 'draft', slug: 's', access_token: 't', link_active: true, expires_at: null, max_views: null, client_name: null, client_company: null, client_email: null, client_phone: null, amount: 0, service_type: null, content: '', created_at: '2026-01-01', sent_at: null, first_viewed_at: null, last_viewed_at: null, view_count: 0, open_count: 0, approved_at: null, decided_at: null, signed_at: null, source_proposal_id: null, ai_warnings: [], versions: [], branding: {}, previous_slugs: [], content_hash: null, form_data: {}, ...o });

describe('KPIs de propostas e contratos', () => {
  const p1 = base({ id: 'p1', status: 'accepted', sent_at: '2026-01-01T00:00:00Z', first_viewed_at: '2026-01-01T02:00:00Z', decided_at: '2026-01-02T00:00:00Z', amount: 1000 });
  const p2 = base({ id: 'p2', status: 'refused', sent_at: '2026-01-01T00:00:00Z', first_viewed_at: '2026-01-01T04:00:00Z', amount: 500 });
  const p3 = base({ id: 'p3', status: 'sent', sent_at: '2026-01-01T00:00:00Z', amount: 300 });
  const p4 = base({ id: 'p4', status: 'viewed', sent_at: '2026-01-01T00:00:00Z', first_viewed_at: '2026-01-01T00:00:00Z' });
  const c1 = base({ id: 'c1', doc_type: 'contract', status: 'signed', source_proposal_id: 'p1', sent_at: '2026-01-03T00:00:00Z', signed_at: '2026-01-04T00:00:00Z', amount: 1000 });
  const c2 = base({ id: 'c2', doc_type: 'contract', status: 'sent', sent_at: '2026-01-03T00:00:00Z', amount: 700 });
  const k = documentKpis([p1, p2, p3, p4, c1, c2], new Date('2026-01-05'));
  it('taxa de visualização = visualizadas / enviadas', () => expect(k.viewRate).toBe(75));
  it('taxa de aprovação = aprovadas / com decisão', () => expect(k.approvalRate).toBe(50));
  it('taxa de conversão = propostas que viraram contrato / enviadas', () => expect(k.conversionRate).toBe(25));
  it('taxa de assinatura = assinados / enviados para assinatura', () => expect(k.signRate).toBe(50));
  it('ticket médio = valor aprovado / quantidade aprovada', () => expect(k.ticket).toBe(1000));
  it('valor assinado e pendente separados', () => { expect(k.signedValue).toBe(1000); expect(k.pendingValue).toBe(700); });
  it('tempo até a primeira visualização em horas', () => expect(k.hoursToFirstView).toBe(2));
});

describe('links e períodos', () => {
  it('slug sem acentos', () => expect(slugify('Proposta Empresa São João!')).toBe('proposta-empresa-sao-joao'));
  it('últimos 7 dias incluem hoje', () => { const [a, b] = periodRange('7d', new Date('2026-03-10T12:00:00')); expect(a!.getDate()).toBe(4); expect(b!.getDate()).toBe(11); });
  it('documento assinado não expira', () => expect(isExpired({ status: 'signed', expires_at: '2020-01-01' })).toBe(false));
});

describe('reabrir contrato para edição', () => {
  const empresa = { status: 'signed', party_role: 'contratado' }; const cliente = (status: string) => ({ status, party_role: 'contratante' });
  it('permite quando só a empresa assinou', () => expect(canReopenForEdit('partially_signed', [empresa, cliente('pending')])).toBe(true));
  it('bloqueia quando o cliente já assinou', () => expect(canReopenForEdit('partially_signed', [empresa, cliente('signed')])).toBe(false));
  it('bloqueia contrato concluído', () => expect(canReopenForEdit('signed', [empresa])).toBe(false));
  it('não oferece reabertura sem assinatura da empresa', () => expect(canReopenForEdit('approved', [cliente('pending')])).toBe(false));
});
