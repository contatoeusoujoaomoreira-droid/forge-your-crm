/** Montagem de contratos sem IA: organização de texto colado e modelos guiados. */

const ORD = String.raw`(?:\d+[ªºa°.]?|(?:d[ée]cima\s+)?(?:primeira|segunda|terceira|quarta|quinta|sexta|s[ée]tima|oitava|nona)|d[ée]cima|vig[ée]sima(?:\s+(?:primeira|segunda|terceira|quarta|quinta|sexta|s[ée]tima|oitava|nona))?|[úu]nica)`;
const CLAUSE = new RegExp(String.raw`^(cl[áa]usula\s+${ORD})\s*[-–—:.]?\s*(.*)$`, 'i');
const PARA = /^(par[áa]grafo\s+(?:[úu]nico|primeiro|segundo|terceiro|quarto|quinto|sexto|\d+[ºo°]?)|§\s*\d+[ºo°]?)\s*[-–—:.]?\s*(.*)$/i;
const SUB = /^(\d{1,2}(?:\.\d{1,2}){1,3})\.?\s*[-–—)]?\s+(.+)$/;
const NUM = /^(\d{1,2})\s*[.)\-–—]\s*(.+)$/;
const LETTER = /^([a-z]|[ivx]{2,4})\)\s+(.+)$/i;
const BULLET = /^[•·▪●○*-]\s+(.+)$/;
const isUpper = (s: string) => s === s.toUpperCase() && (s.match(/[A-ZÀ-Ý]/g) || []).length >= 4;
const startsBlock = (l: string) => CLAUSE.test(l) || PARA.test(l) || SUB.test(l) || NUM.test(l) || LETTER.test(l) || BULLET.test(l) || /^#/.test(l);

/** Organiza um contrato colado em título, cláusulas, itens e listas, sem alterar as palavras. */
export function formatPastedContract(input: string) {
  const raw = input.replace(/\r\n?/g, '\n').replace(/[\u00a0\t]/g, ' ').split('\n').map(l => l.replace(/ {2,}/g, ' ').trim());
  // junta linhas quebradas no meio da frase (comum ao copiar de PDF)
  const lines: string[] = [];
  for (const l of raw) {
    const prev = lines[lines.length - 1];
    if (l && prev && !/[.;:!?]$/.test(prev) && /^[a-zà-ý]/.test(l) && !startsBlock(l) && !isUpper(prev)) lines[lines.length - 1] = `${prev} ${l}`;
    else lines.push(l);
  }
  const out: { text: string; list: boolean }[] = [];
  const push = (text: string, list = false) => out.push({ text, list });
  let title = ''; let clauses = 0; let first = true;
  for (const l of lines) {
    if (!l) continue;
    const wasFirst = first; first = false;
    let m: RegExpExecArray | null;
    if (/^#{1,4}\s/.test(l)) { if (/^##\s/.test(l)) clauses++; if (/^#\s/.test(l) && !title) title = l.replace(/^#\s+/, ''); push(l); continue; }
    if ((m = CLAUSE.exec(l))) {
      clauses++;
      const rest = m[2].trim();
      if (!rest || (rest.length <= 90 && (isUpper(rest) || !/[.;]$/.test(rest)))) push(`## ${l.toUpperCase()}`);
      else { push(`## ${m[1].toUpperCase()}`); push(rest); }
      continue;
    }
    if ((m = PARA.exec(l))) { push(`**${m[1].replace(/\s+/g, ' ')}.** ${m[2]}`.trim()); continue; }
    if ((m = SUB.exec(l))) { push(`**${m[1]}.** ${m[2]}`); continue; }
    if ((m = NUM.exec(l))) {
      if (isUpper(m[2]) && m[2].length <= 100 && !/_/.test(m[2])) { clauses++; push(`## ${m[1]}. ${m[2]}`); }
      else push(`**${m[1]}.** ${m[2]}`);
      continue;
    }
    if ((m = LETTER.exec(l))) { push(`- ${m[1].toLowerCase()}) ${m[2]}`, true); continue; }
    if ((m = BULLET.exec(l))) { push(`- ${m[1]}`, true); continue; }
    if (wasFirst && l.length <= 140 && (isUpper(l) || /contrato|termo|acordo|aditivo|instrumento/i.test(l))) { title = l; push(`# ${l.toUpperCase()}`); continue; }
    if (isUpper(l) && l.length <= 90 && !/[:_.]/.test(l)) { clauses++; push(`## ${l}`); continue; }
    push(l);
  }
  const content = out.map((b, i) => (i && !(b.list && out[i - 1].list) ? '\n' : '') + b.text).join('\n');
  return { content, clauses, title };
}

/** "1.500,00", "R$ 1500" ou "1500.5" → número. */
export function parseMoney(v: unknown) {
  const s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (!s) return 0;
  const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s);
  return Number.isFinite(n) ? n : 0;
}
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ');

export type ContractKind = 'marketing' | 'saas' | 'servicos';
export type GuidedField = { key: string; label: string; area?: boolean; wide?: boolean; def?: string; hint?: string };
export type GuidedSection = { title: string; hint?: string; fields: GuidedField[] };

export const KIND_LABEL: Record<ContractKind, string> = {
  marketing: 'Assessoria de marketing e tráfego', saas: 'Software / SaaS', servicos: 'Prestação de serviços geral',
};
const KIND_TITLE: Record<ContractKind, string> = {
  marketing: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE ASSESSORIA DE MARKETING DIGITAL',
  saas: 'CONTRATO DE LICENÇA DE USO DE SOFTWARE (SaaS)',
  servicos: 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS',
};

const PARTIES: GuidedSection[] = [
  { title: 'Contratante (seu cliente)', fields: [
    { key: 'contratante', label: 'Razão social / nome do contratante' }, { key: 'cnpj', label: 'CNPJ/CPF do contratante' },
    { key: 'endereco', label: 'Endereço do contratante', wide: true }, { key: 'responsavel', label: 'Representante que assina' },
    { key: 'cpf', label: 'CPF do representante' }, { key: 'email', label: 'E-mail do contratante' }, { key: 'telefone', label: 'WhatsApp do contratante' } ] },
  { title: 'Contratada (sua empresa)', fields: [
    { key: 'contratado', label: 'Razão social da contratada' }, { key: 'contratado_cnpj', label: 'CNPJ da contratada' },
    { key: 'contratado_endereco', label: 'Endereço da contratada', wide: true }, { key: 'contratado_responsavel', label: 'Representante da contratada' },
    { key: 'contratado_email', label: 'E-mail da contratada' } ] },
];
const money = (recurring: boolean): GuidedSection => ({ title: 'Valores e pagamento', fields: [
  { key: 'valor', label: recurring ? 'Valor mensal (R$)' : 'Valor total (R$)' }, { key: 'forma_pagamento', label: 'Forma de pagamento', def: 'PIX ou boleto bancário' },
  { key: 'vencimento', label: recurring ? 'Dia de vencimento' : 'Vencimento / parcelas', def: recurring ? 'todo dia 10' : '' },
  { key: 'multa_atraso', label: 'Multa por atraso (%)', def: '2' }, { key: 'juros_atraso', label: 'Juros por atraso (% ao mês)', def: '1' },
  { key: 'reajuste', label: 'Índice de reajuste anual', def: 'IPCA' } ] });
const TERM: GuidedSection = { title: 'Vigência, rescisão e foro', hint: 'Rescisão e foro são os pontos que mais geram disputa: preencha todos.', fields: [
  { key: 'data_inicio', label: 'Data de início' }, { key: 'vigencia_meses', label: 'Prazo mínimo (meses)', def: '6' },
  { key: 'aviso_previo', label: 'Aviso prévio para rescisão (dias)', def: '30' }, { key: 'multa_rescisao', label: 'Multa por rescisão antecipada (% do saldo restante)', def: '20' },
  { key: 'prazo_sanar', label: 'Prazo para corrigir descumprimento (dias)', def: '10' }, { key: 'foro_cidade', label: 'Comarca do foro (cidade)' }, { key: 'foro_uf', label: 'UF do foro' } ] };

const SPECIFIC: Record<ContractKind, GuidedSection[]> = {
  marketing: [
    { title: 'Escopo e setup inicial', fields: [
      { key: 'servicos', label: 'Serviços contratados', area: true, wide: true, def: 'Planejamento de campanhas, gestão de tráfego pago, produção de criativos e acompanhamento de desempenho.' },
      { key: 'plataformas', label: 'Plataformas de anúncio', def: 'Meta Ads (Facebook e Instagram) e Google Ads' },
      { key: 'prazo_setup', label: 'Prazo do setup (dias úteis)', def: '10' },
      { key: 'setup', label: 'Itens inclusos no setup (um por linha)', area: true, wide: true, def: 'Meta Pixel e API de Conversões\nGoogle Tag Manager (GTM)\nGoogle Analytics 4 (GA4)\nParametrização de links com UTMs\nVinculação e configuração das contas de anúncios' } ] },
    { title: 'Criativos e rodadas de ajustes', fields: [
      { key: 'entregaveis', label: 'Entregas mensais (ex.: 4 vídeos, 8 imagens)', area: true, wide: true },
      { key: 'rodadas_video', label: 'Rodadas de ajuste de ideia por vídeo', def: '2' }, { key: 'rodadas_imagem', label: 'Rodadas de ajuste por imagem/carrossel', def: '2' },
      { key: 'prazo_ajustes', label: 'Prazo para pedir ajustes (horas úteis)', def: '48' }, { key: 'prazo_aprovacao', label: 'Prazo de aprovação do cliente (dias úteis)', def: '3' } ] },
    { title: 'Verba de mídia e prestação de contas', fields: [
      { key: 'verba', label: 'Verba mensal de anúncios de referência (R$)', hint: 'Paga pelo cliente direto às plataformas.' },
      { key: 'relatorio', label: 'Periodicidade do relatório', def: 'mensal' }, { key: 'reuniao', label: 'Reunião de alinhamento', def: 'mensal, por videoconferência' },
      { key: 'metricas', label: 'Métricas do relatório', area: true, wide: true, def: 'investimento, impressões, alcance, cliques, CTR, CPC, CPM, conversões, custo por resultado (CPA/CPL) e ROAS' } ] },
  ],
  saas: [
    { title: 'Plano e limites', fields: [
      { key: 'software', label: 'Nome do software / plataforma' }, { key: 'plano', label: 'Plano contratado' },
      { key: 'usuarios', label: 'Limite de usuários' }, { key: 'limites', label: 'Outros limites (produtos, conexões, armazenamento)', area: true, wide: true } ] },
    { title: 'Implantação, suporte e SLA', fields: [
      { key: 'implantacao', label: 'Implantação e treinamento', area: true, wide: true, def: 'Configuração inicial da conta e um treinamento remoto para a equipe do contratante.' },
      { key: 'sla', label: 'Disponibilidade mensal mínima (%)', def: '99' }, { key: 'suporte', label: 'Canal e horário de suporte', def: 'WhatsApp e e-mail, em dias úteis, das 9h às 18h' },
      { key: 'prazo_resposta', label: 'Prazo de primeira resposta (horas úteis)', def: '8' } ] },
    { title: 'Inadimplência e dados', fields: [
      { key: 'suspensao', label: 'Suspensão do acesso após atraso de (dias)', def: '10' }, { key: 'exportacao', label: 'Prazo para exportar dados após o término (dias)', def: '30' } ] },
  ],
  servicos: [
    { title: 'Escopo e entregas', fields: [
      { key: 'servicos', label: 'Serviços contratados', area: true, wide: true }, { key: 'entregaveis', label: 'Entregáveis', area: true, wide: true },
      { key: 'prazo_entrega', label: 'Prazos de entrega', def: 'conforme cronograma acordado entre as partes' },
      { key: 'rodadas', label: 'Rodadas de ajuste por entrega', def: '2' }, { key: 'prazo_ajustes', label: 'Prazo para pedir ajustes (horas úteis)', def: '48' } ] },
  ],
};

export const guidedSections = (kind: ContractKind): GuidedSection[] => [...PARTIES, ...SPECIFIC[kind], money(kind !== 'servicos'), TERM];
export const guidedDefaults = (kind: ContractKind) =>
  Object.fromEntries(guidedSections(kind).flatMap(s => s.fields).filter(f => f.def).map(f => [f.key, f.def as string])) as Record<string, string>;

type Clause = { title: string; items: string[] };

/** Monta o contrato a partir do formulário; campo vazio vira [A DEFINIR: ...] para revisão. */
export function buildGuidedContract(kind: ContractKind, values: Record<string, unknown>) {
  const labels = Object.fromEntries(guidedSections(kind).flatMap(s => s.fields).map(f => [f.key, f.label]));
  const missing: string[] = [];
  const v = (k: string) => { const s = String(values[k] ?? '').trim(); if (s) return s; missing.push(labels[k] || k); return `[A DEFINIR: ${labels[k] || k}]`; };
  const cash = (k: string) => { const n = parseMoney(values[k]); if (n > 0) return brl(n); missing.push(labels[k] || k); return `[A DEFINIR: ${labels[k] || k}]`; };
  const lines = (k: string) => { const l = String(values[k] ?? '').split('\n').map(s => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean); if (!l.length) { missing.push(labels[k] || k); return `- [A DEFINIR: ${labels[k] || k}]`; } return l.map(s => `- ${s}`).join('\n'); };
  const recurring = kind !== 'servicos';

  const payment: Clause = { title: 'REMUNERAÇÃO E PAGAMENTO', items: [
    `Pelos serviços, a CONTRATANTE pagará à CONTRATADA ${recurring ? 'o valor mensal' : 'o valor total'} de **${cash('valor')}**, por ${v('forma_pagamento')}, com vencimento ${v('vencimento')}.`,
    `O atraso sujeita a CONTRATANTE a multa de ${v('multa_atraso')}% sobre o valor em aberto, juros de ${v('juros_atraso')}% ao mês e correção monetária, calculados proporcionalmente aos dias de atraso.`,
    ...(recurring ? [`O valor será reajustado a cada 12 (doze) meses pela variação do ${v('reajuste')} ou, na sua falta, pelo índice que o substituir.`] : []),
    'Os tributos incidentes são de responsabilidade de quem a lei definir como contribuinte. A CONTRATADA emitirá o documento fiscal correspondente a cada pagamento.',
  ] };
  const termination: Clause = { title: 'VIGÊNCIA E RESCISÃO', items: [
    `Este contrato tem início em ${v('data_inicio')} e prazo mínimo de ${v('vigencia_meses')} meses, renovando-se automaticamente por prazo indeterminado se nenhuma das partes se manifestar por escrito em sentido contrário.`,
    `Qualquer das partes pode rescindir este contrato sem motivo, mediante aviso prévio por escrito (e-mail ou WhatsApp informados neste contrato) de ${v('aviso_previo')} dias, período em que os serviços e os pagamentos continuam normalmente.`,
    'Na rescisão, são devidos os valores proporcionais (pro rata die) aos serviços prestados até a data efetiva do encerramento, sem cobrança de períodos não prestados.',
    `Se a rescisão sem motivo ocorrer antes do fim do prazo mínimo, a parte que rescindir pagará à outra multa compensatória de ${v('multa_rescisao')}% sobre o valor das parcelas que faltarem até o fim do prazo mínimo.`,
    `O contrato pode ser rescindido por justa causa, sem multa para a parte inocente e sem aviso prévio, se a outra parte descumprir obrigação contratual e não corrigir a falha em até ${v('prazo_sanar')} dias após notificação por escrito, ou em caso de falência, recuperação judicial ou atraso de pagamento superior a 30 (trinta) dias.`,
    'Encerrado o contrato, a CONTRATADA entregará em até 5 (cinco) dias úteis os materiais, arquivos e acessos pertencentes à CONTRATANTE, e a CONTRATANTE quitará os valores vencidos.',
  ] };
  const privacy: Clause = { title: 'CONFIDENCIALIDADE E PROTEÇÃO DE DADOS (LGPD)', items: [
    'As partes manterão em sigilo as informações comerciais, técnicas, financeiras e de clientes a que tiverem acesso, durante a vigência e por 5 (cinco) anos após o término.',
    'As partes cumprirão a Lei nº 13.709/2018 (LGPD). Quanto aos dados pessoais tratados em razão deste contrato, a CONTRATANTE é a controladora e a CONTRATADA a operadora, que os tratará apenas conforme as instruções da CONTRATANTE e para as finalidades deste contrato.',
    'A CONTRATADA comunicará à CONTRATANTE, em até 48 (quarenta e oito) horas da ciência, qualquer incidente de segurança que envolva dados pessoais.',
  ] };
  const general: Clause = { title: 'DISPOSIÇÕES GERAIS', items: [
    'Este contrato não cria vínculo empregatício, societário ou de representação entre as partes ou seus colaboradores.',
    `As comunicações entre as partes são válidas quando feitas por escrito nos contatos informados neste contrato (CONTRATANTE: ${v('email')} / ${v('telefone')}; CONTRATADA: ${v('contratado_email')}).`,
    'Qualquer alteração deste contrato só vale por aditivo escrito e assinado pelas partes. A tolerância com o descumprimento de alguma cláusula não significa renúncia ao direito.',
    'As partes reconhecem a validade da assinatura eletrônica deste contrato, nos termos da Medida Provisória nº 2.200-2/2001 e da Lei nº 14.063/2020.',
  ] };
  const forum: Clause = { title: 'FORO', items: [
    `As partes elegem o foro da Comarca de ${v('foro_cidade')}/${v('foro_uf')} para resolver as questões deste contrato, com renúncia a qualquer outro, por mais privilegiado que seja.`,
    'As partes concordam que eventual processo tramite pelo Juízo 100% Digital (Resolução CNJ nº 345/2020), quando disponível na comarca eleita.',
  ] };

  let body: Clause[];
  if (kind === 'marketing') body = [
    { title: 'OBJETO', items: [
      `Prestação, pela CONTRATADA, de serviços de assessoria de marketing digital: ${v('servicos')}`,
      `As campanhas serão veiculadas nas seguintes plataformas: ${v('plataformas')}.`,
      'Serviços não descritos neste contrato dependem de orçamento e aprovação prévios e por escrito.',
    ] },
    { title: 'SETUP INICIAL E RASTREAMENTO', items: [
      `O setup inicial será concluído em até ${v('prazo_setup')} dias úteis após a CONTRATANTE fornecer todos os acessos necessários, e inclui:\n${lines('setup')}`,
      'Ferramentas, integrações ou configurações não listadas acima não fazem parte do setup e serão orçadas à parte.',
    ] },
    { title: 'TITULARIDADE DAS CONTAS E PATRIMÔNIO DIGITAL', items: [
      'Todas as contas, perfis e ativos digitais usados na execução deste contrato — incluindo Gerenciador de Negócios (Meta Business), contas de anúncios, Google Ads, Google Analytics, Google Tag Manager, pixels, públicos, páginas e perfis — são de titularidade exclusiva da CONTRATANTE.',
      'As contas serão criadas com usuário e senha da CONTRATANTE, que concederá à CONTRATADA acesso de usuário ou parceiro, limitado ao nível de permissão necessário aos serviços.',
      'É vedado à CONTRATADA alterar a titularidade, remover administradores da CONTRATANTE, reter acessos ou condicionar sua devolução a qualquer pagamento.',
      'Se, por necessidade técnica, algum ativo for criado em nome da CONTRATADA, ela o transferirá à CONTRATANTE em até 5 (cinco) dias úteis da solicitação. Ao término do contrato, os acessos da CONTRATADA serão removidos e todos os dados, históricos, públicos e configurações permanecem com a CONTRATANTE.',
    ] },
    { title: 'CRIATIVOS E RODADAS DE AJUSTES', items: [
      `A CONTRATADA entregará mensalmente: ${v('entregaveis')}`,
      'Antes da produção, a CONTRATADA submeterá o roteiro ou conceito de cada peça à aprovação por escrito da CONTRATANTE.',
      `Ajustes de ideia ou de criativo estão limitados a ${v('rodadas_video')} rodada(s) por vídeo e a ${v('rodadas_imagem')} rodada(s) por imagem ou carrossel, solicitadas de forma consolidada em até ${v('prazo_ajustes')} horas úteis após a entrega da peça.`,
      'Correções de qualidade — falhas técnicas, erros de texto, divergência em relação ao roteiro aprovado ou defeitos de geração por inteligência artificial — serão feitas quantas vezes forem necessárias, sem custo e sem contar como rodada de ajuste.',
      'A mudança de conceito ou roteiro depois de aprovado é considerada nova peça e será orçada à parte.',
      `A CONTRATANTE aprovará ou pedirá ajustes em até ${v('prazo_aprovacao')} dias úteis. O atraso na aprovação prorroga, pelo mesmo período, os prazos de entrega e veiculação.`,
    ] },
    { title: 'VERBA DE MÍDIA', items: [
      `O investimento em anúncios (recargas e créditos nas plataformas) é pago diretamente pela CONTRATANTE às plataformas e não integra a remuneração da CONTRATADA. Verba mensal de referência: ${cash('verba')}.`,
      'A definição e qualquer alteração do orçamento por campanha, anúncio ou publicação impulsionada dependem de aprovação prévia e por escrito (e-mail ou WhatsApp) da CONTRATANTE.',
      'A CONTRATADA não poderá ultrapassar o orçamento aprovado e responderá pelo valor excedente a que der causa.',
    ] },
    { title: 'MÉTRICAS, RELATÓRIOS E PRESTAÇÃO DE CONTAS', items: [
      `A CONTRATADA obriga-se a apresentar relatório ${v('relatorio')} de desempenho contendo, no mínimo: ${v('metricas')}, acompanhado de análise dos resultados e do plano de ação para o período seguinte.`,
      `Haverá reunião de alinhamento ${v('reuniao')}, para apresentação dos resultados.`,
      'A CONTRATANTE terá acesso de leitura, a qualquer tempo, às contas de anúncios e aos painéis de métricas.',
      'A CONTRATADA empregará as melhores práticas do mercado, mas não garante volume de vendas ou resultado financeiro específico, que dependem de fatores externos como mercado, produto, preço e atendimento da CONTRATANTE.',
    ] },
    payment,
    { title: 'OBRIGAÇÕES DAS PARTES', items: [
      'Cabe à CONTRATADA: executar os serviços com diligência e nos prazos acordados; seguir as políticas das plataformas; manter a CONTRATANTE informada; e cumprir as obrigações de relatório desta contratação.',
      'Cabe à CONTRATANTE: fornecer acessos, informações e materiais necessários; aprovar roteiros, peças e orçamentos nos prazos; manter saldo de mídia nas plataformas; e efetuar os pagamentos em dia.',
      'A CONTRATANTE responde pela veracidade das informações sobre seus produtos e ofertas e pelo direito de uso das marcas, imagens e materiais que fornecer.',
    ] },
    termination, privacy,
    { title: 'PROPRIEDADE INTELECTUAL', items: [
      'Os criativos, textos e peças produzidos e pagos pertencem à CONTRATANTE, que poderá usá-los livremente após a quitação do período correspondente.',
      'A CONTRATADA só poderá divulgar os trabalhos em seu portfólio com autorização por escrito da CONTRATANTE.',
    ] },
    general, forum,
  ];
  else if (kind === 'saas') body = [
    { title: 'OBJETO E LICENÇA', items: [
      `A CONTRATADA concede à CONTRATANTE licença de uso não exclusiva e intransferível do software ${v('software')}, no plano ${v('plano')}, acessado pela internet durante a vigência deste contrato.`,
      'A licença não transfere propriedade do software, do código-fonte ou de qualquer direito além do uso aqui descrito.',
    ] },
    { title: 'LIMITES DE USO', items: [
      `O plano contratado permite até ${v('usuarios')} usuário(s).`,
      `Demais limites do plano: ${v('limites')}`,
      'O uso acima dos limites depende da contratação de plano superior ou de adicional, mediante aceite prévio da CONTRATANTE.',
    ] },
    { title: 'IMPLANTAÇÃO, SUPORTE E DISPONIBILIDADE (SLA)', items: [
      `Implantação: ${v('implantacao')}`,
      `O suporte é prestado por ${v('suporte')}, com primeira resposta em até ${v('prazo_resposta')} horas úteis.`,
      `A CONTRATADA manterá o software disponível em ao menos ${v('sla')}% do tempo em cada mês, excluídas manutenções programadas avisadas com 24 (vinte e quatro) horas de antecedência e falhas de terceiros fora do seu controle (internet, provedores e plataformas integradas).`,
      'Se a disponibilidade mensal ficar abaixo do mínimo, a CONTRATANTE terá desconto proporcional ao tempo de indisponibilidade na mensalidade seguinte.',
    ] },
    { ...payment, title: 'MENSALIDADE, REAJUSTE E INADIMPLÊNCIA', items: [...payment.items,
      `O atraso superior a ${v('suspensao')} dias autoriza a CONTRATADA a suspender o acesso, após aviso por escrito, até a regularização, sem perda dos dados durante a suspensão.`] },
    { title: 'DADOS, LGPD E SEGURANÇA', items: [
      'Os dados inseridos no software pertencem à CONTRATANTE. A CONTRATADA não os utilizará para finalidade diversa da prestação do serviço.',
      ...privacy.items.slice(1),
      'A CONTRATADA manterá medidas técnicas de segurança adequadas, incluindo controle de acesso e cópias de segurança periódicas.',
      privacy.items[0],
    ] },
    { title: 'EXPORTAÇÃO E DEVOLUÇÃO DOS DADOS', items: [
      `Encerrado o contrato por qualquer motivo, a CONTRATANTE poderá exportar seus dados em formato usual de mercado por ${v('exportacao')} dias.`,
      'Após esse prazo, a CONTRATADA poderá excluir os dados em definitivo, salvo os que deva guardar por obrigação legal.',
    ] },
    { title: 'PROPRIEDADE INTELECTUAL', items: [
      'O software, sua marca, código, layout e documentação são de propriedade exclusiva da CONTRATADA. É vedado copiar, modificar, fazer engenharia reversa, sublicenciar ou revender o software sem autorização por escrito.',
    ] },
    termination,
    { title: 'LIMITAÇÃO DE RESPONSABILIDADE', items: [
      'A responsabilidade total da CONTRATADA por danos decorrentes deste contrato limita-se ao valor pago pela CONTRATANTE nos 12 (doze) meses anteriores ao fato, excluídos lucros cessantes e danos indiretos.',
      'Esse limite não se aplica em caso de dolo, culpa grave ou violação das obrigações de proteção de dados pessoais.',
    ] },
    general, forum,
  ];
  else body = [
    { title: 'OBJETO', items: [
      `Prestação, pela CONTRATADA, dos seguintes serviços: ${v('servicos')}`,
      'Serviços não descritos neste contrato dependem de orçamento e aprovação prévios e por escrito.',
    ] },
    { title: 'ENTREGÁVEIS, PRAZOS E AJUSTES', items: [
      `Entregáveis: ${v('entregaveis')}`,
      `Prazos: ${v('prazo_entrega')}.`,
      `Cada entrega dá direito a ${v('rodadas')} rodada(s) de ajustes, solicitadas de forma consolidada em até ${v('prazo_ajustes')} horas úteis após a entrega. Correções de erros da CONTRATADA não contam como rodada de ajuste.`,
      'Pedidos que alterem o escopo aprovado serão orçados à parte.',
    ] },
    payment,
    { title: 'OBRIGAÇÕES DAS PARTES', items: [
      'Cabe à CONTRATADA executar os serviços com diligência, qualidade técnica e nos prazos acordados, mantendo a CONTRATANTE informada do andamento.',
      'Cabe à CONTRATANTE fornecer informações, acessos e materiais necessários, aprovar as entregas nos prazos e efetuar os pagamentos em dia.',
    ] },
    termination, privacy,
    { title: 'PROPRIEDADE INTELECTUAL', items: [
      'Os materiais produzidos e pagos pertencem à CONTRATANTE após a quitação. Métodos, ferramentas e conhecimentos prévios da CONTRATADA permanecem de sua propriedade.',
    ] },
    general, forum,
  ];

  const head = [
    `# ${KIND_TITLE[kind]}`, '',
    `**CONTRATANTE:** ${v('contratante')}, inscrita no CNPJ/CPF sob o nº ${v('cnpj')}, com endereço em ${v('endereco')}, neste ato representada por ${v('responsavel')}, CPF nº ${v('cpf')}.`, '',
    `**CONTRATADA:** ${v('contratado')}, inscrita no CNPJ sob o nº ${v('contratado_cnpj')}, com endereço em ${v('contratado_endereco')}, neste ato representada por ${v('contratado_responsavel')}.`, '',
    'As partes acima identificadas celebram este contrato, que se rege pelas cláusulas a seguir.',
  ];
  const text = body.flatMap((c, i) => ['', `## CLÁUSULA ${i + 1}ª — ${c.title}`, '', ...c.items.flatMap((it, j) => [`**${i + 1}.${j + 1}.** ${it}`, ''])]);
  const tail = ['## ASSINATURAS', '', 'E, por estarem de acordo, as partes assinam este contrato eletronicamente.', '',
    `**CONTRATANTE:** ${v('contratante')} — ${v('responsavel')}`, '', `**CONTRATADA:** ${v('contratado')} — ${v('contratado_responsavel')}`];
  return { content: [...head, ...text, ...tail].join('\n').replace(/\n{3,}/g, '\n\n'), missing: [...new Set(missing)], title: KIND_TITLE[kind] };
}
