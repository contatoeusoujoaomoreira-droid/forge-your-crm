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

import { buildGuidedContract, formatPastedContract, guidedDefaults, parseMoney } from '@/lib/contractBuilder';

describe('contrato colado: só organiza, sem mudar palavras', () => {
  const pasted = 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS\n\nCLÁUSULA PRIMEIRA – DO OBJETO\n1.1 A contratada prestará serviços de\nmarketing digital.\nParágrafo único. Não inclui impressos.\na) vídeos;\nb) imagens.\n\n2. DO FORO\nFica eleito o foro de Santo André/SP.';
  const r = formatPastedContract(pasted);
  it('reconhece título, cláusulas, itens e listas', () => {
    expect(r.content).toContain('# CONTRATO DE PRESTAÇÃO DE SERVIÇOS');
    expect(r.content).toContain('## CLÁUSULA PRIMEIRA – DO OBJETO');
    expect(r.content).toContain('**1.1.** A contratada prestará serviços de marketing digital.');
    expect(r.content).toContain('**Parágrafo único.** Não inclui impressos.');
    expect(r.content).toContain('- a) vídeos;\n- b) imagens.');
    expect(r.content).toContain('## 2. DO FORO');
    expect(r.clauses).toBe(2);
  });
  it('preserva todas as palavras do texto original', () => {
    const words = (s: string) => s.replace(/[#*-]/g, ' ').toLowerCase().split(/\s+/).filter(Boolean).map(w => w.replace(/\.$/, '')).sort();
    expect(words(r.content)).toEqual(words(pasted));
  });
});

describe('contrato guiado de marketing', () => {
  const filled = { ...guidedDefaults('marketing'), contratante: 'Matriz Ltda', valor: '2.500,00', foro_cidade: 'Santo André', foro_uf: 'SP', aviso_previo: '30', multa_rescisao: '20', rodadas_video: '2', rodadas_imagem: '2' };
  const r = buildGuidedContract('marketing', filled);
  it('traz os pontos exigidos pelo cliente', () => {
    expect(r.content).toContain('aviso prévio por escrito (e-mail ou WhatsApp informados neste contrato) de 30 dias');
    expect(r.content).toContain('multa compensatória de 20%');
    expect(r.content).toContain('titularidade exclusiva da CONTRATANTE');
    expect(r.content).toContain('2 rodada(s) por vídeo e a 2 rodada(s) por imagem ou carrossel');
    expect(r.content).toContain('sem contar como rodada de ajuste');
    expect(r.content).toContain('Google Tag Manager (GTM)');
    expect(r.content).toContain('aprovação prévia e por escrito (e-mail ou WhatsApp) da CONTRATANTE');
    expect(r.content).toContain('obriga-se a apresentar relatório mensal');
    expect(r.content).toContain('Comarca de Santo André/SP');
    expect(r.content).toContain('Juízo 100% Digital');
    expect(r.content).toContain('R$ 2.500,00');
  });
  it('marca campo vazio como A DEFINIR e avisa', () => {
    expect(r.content).toContain('[A DEFINIR: CNPJ/CPF do contratante]');
    expect(r.missing).toContain('CNPJ/CPF do contratante');
    expect(r.missing).not.toContain('Comarca do foro (cidade)');
  });
  it('SaaS traz SLA, exportação de dados e suspensão', () => {
    const s = buildGuidedContract('saas', guidedDefaults('saas')).content;
    expect(s).toContain('ao menos 99% do tempo');
    expect(s).toContain('exportar seus dados em formato usual de mercado por 30 dias');
    expect(s).toContain('atraso superior a 10 dias');
  });
  it('lê valores em formato brasileiro', () => {
    expect(parseMoney('R$ 1.500,50')).toBe(1500.5); expect(parseMoney('1500')).toBe(1500); expect(parseMoney('')).toBe(0);
  });
});
