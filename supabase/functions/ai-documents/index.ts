import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { streamResponse, streamChatCompletion, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.2.1';
import type {} from '../_shared/ai-gateway/models.d.ts';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
const ipOf = (req: Request) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || null;
async function sha256(t: string) { const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join(''); }

const RULES = `Regras obrigatórias:
- Escreva em português do Brasil, em Markdown (títulos ##, listas, **negrito**).
- NUNCA invente valores, prazos, garantias, CNPJ, CPF, endereços, nomes ou condições. Quando faltar um dado, escreva [A DEFINIR: descrição] no texto.
- Preserve exatamente valores, escopo e condições informados.
- Ao final, depois de uma linha contendo apenas ---AVISOS---, liste em linhas iniciadas por "- " as informações ausentes, inconsistências ou cláusulas que exigem revisão humana.
- O documento é um RASCUNHO para revisão; não declare validade jurídica.`;

async function runText(instructions: string, input: string) {
  let out = '';
  const stream = await streamResponse({ model: 'openai/gpt-6.1-sol', instructions, input });
  for await (const ev of stream) { if (ev.type === 'response.output_text.delta') out += ev.delta; }
  const [body, warn = ''] = out.split('---AVISOS---');
  return { content: body.trim(), warnings: warn.split('\n').map(l => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean) };
}

async function extractFile(b64: string, mime: string) {
  let out = '';
  const stream = await streamChatCompletion({
    model: 'google/gemini-3.8-flash',
    messages: [{ role: 'user', content: [
      { type: 'text', text: 'Transcreva fielmente TODO o texto deste documento (use OCR se for digitalizado). Mantenha a estrutura. Não resuma e não comente.' },
      { type: 'image_url', image_url: { url: `data:${mime};base64,${b64}` } },
    ] }],
  });
  for await (const ev of stream) out += ev.choices?.[0]?.delta?.content || '';
  return out;
}

const EXTRACT_SCHEMA = { type: 'object', additionalProperties: false, required: ['contratante','cnpj','responsavel','cpf','email','telefone','endereco','contratado','contratado_cnpj','servico','escopo','entregaveis','valor_total','pagamento','prazos','obrigacoes','clausulas'],
  properties: Object.fromEntries(['contratante','cnpj','responsavel','cpf','email','telefone','endereco','contratado','contratado_cnpj','servico','escopo','entregaveis','pagamento','prazos','obrigacoes','clausulas'].map(k => [k, { type: 'string' }]).concat([['valor_total', { type: 'number' }]])) };

async function structured(text: string) {
  let out = '';
  const stream = await streamResponse({ model: 'openai/gpt-6.1-sol',
    instructions: 'Extraia os dados da proposta comercial. Use string vazia (ou 0 para valor) quando o dado não estiver presente. Nunca invente.',
    input: text.slice(0, 60000),
    text: { format: { type: 'json_schema', name: 'proposta', schema: EXTRACT_SCHEMA, strict: true } } });
  for await (const ev of stream) { if (ev.type === 'response.output_text.delta') out += ev.delta; }
  return JSON.parse(out);
}

async function superAdmin(req: Request) {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const { data } = await admin.auth.getUser(auth.slice(7));
  if (!data?.user) return null;
  const { data: ok } = await admin.rpc('has_role', { _user_id: data.user.id, _role: 'super_admin' });
  return ok ? data.user : null;
}

async function settingsFor(uid: string) {
  const { data } = await admin.from('ai_document_settings').select('*').eq('owner_id', uid).maybeSingle();
  return data || { enabled: true, global_instructions: '', tone: 'profissional', monthly_limit: 300 };
}

async function loadPublic(slug: string, token: string) {
  const { data: docs } = await admin.from('ai_documents').select('*').or(`slug.eq.${slug},previous_slugs.cs.{${slug}}`).limit(1);
  const doc = docs?.[0];
  if (!doc || doc.access_token !== token) return { error: 'Documento não encontrado.', status: 404 };
  if (!doc.link_active) return { error: 'Este link foi desativado.', status: 410 };
  if (doc.expires_at && new Date(doc.expires_at) < new Date() && !['signed','accepted'].includes(doc.status)) return { error: 'Este link expirou.', status: 410 };
  if (!['sent','viewed','accepted','refused','partially_signed','signed','approved'].includes(doc.status)) return { error: 'Documento ainda não liberado.', status: 403 };
  return { doc };
}
const event = (doc: any, type: string, req: Request, metadata: Record<string, unknown> = {}, actor = 'cliente') =>
  admin.from('ai_document_events').insert({ document_id: doc.id, owner_id: doc.owner_id, event_type: type, actor, metadata, ip_address: ipOf(req) });

const publicView = (doc: any, signers: any[]) => ({
  id: doc.id, doc_type: doc.doc_type, number: doc.number, title: doc.title, status: doc.status, content: doc.content,
  client_name: doc.client_name, client_company: doc.client_company, amount: doc.amount, expires_at: doc.expires_at,
  branding: doc.branding, public_theme: doc.public_theme || 'dark', created_at: doc.created_at, signed_at: doc.signed_at, content_hash: doc.content_hash,
  signers: signers.map(s => ({ id: s.id, party_role: s.party_role, name: s.name, cpf: s.cpf ? s.cpf.replace(/^(\d{3}).*(\d{2})$/, '$1.***.***-$2') : null, order_index: s.order_index, status: s.status, signed_at: s.signed_at, signature_image: s.signature_image, signature_kind: s.signature_kind, ip_address: s.ip_address, content_hash: s.content_hash })),
});

async function refreshSignStatus(docId: string) {
  const { data: s } = await admin.from('ai_document_signers').select('status').eq('document_id', docId);
  const total = s?.length || 0, done = (s || []).filter(x => x.status === 'signed').length;
  if (!total || !done) return null;
  const status = done === total ? 'signed' : 'partially_signed';
  await admin.from('ai_documents').update({ status, ...(status === 'signed' ? { signed_at: new Date().toISOString() } : {}) }).eq('id', docId);
  return status;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const raw = await req.json().catch(() => ({}));
    const action = String(raw?.action || '');

    // ---------- PÚBLICO ----------
    if (action.startsWith('public_')) {
      const base = z.object({ slug: z.string().min(1).max(120), token: z.string().min(16).max(128) }).safeParse(raw);
      if (!base.success) return json({ error: 'Link inválido.' }, 400);
      const r = await loadPublic(base.data.slug, base.data.token);
      if (!r.doc) return json({ error: r.error }, r.status);
      const doc = r.doc;
      if (action === 'public_get') {
        if (doc.max_views && doc.open_count >= doc.max_views) return json({ error: 'Limite de acessos deste link atingido.' }, 410);
        await admin.from('ai_documents').update({ open_count: doc.open_count + 1 }).eq('id', doc.id);
        await event(doc, 'link_opened', req, { ua: req.headers.get('user-agent')?.slice(0, 200) });
      } else if (action === 'public_viewed') {
        const now = new Date().toISOString();
        await admin.from('ai_documents').update({ view_count: doc.view_count + 1, last_viewed_at: now, first_viewed_at: doc.first_viewed_at || now, ...(doc.status === 'sent' ? { status: 'viewed' } : {}) }).eq('id', doc.id);
        await event(doc, 'document_viewed', req);
        return json({ ok: true });
      } else if (action === 'public_decide') {
        const d = z.object({ decision: z.enum(['accepted', 'refused']), note: z.string().max(1000).optional() }).safeParse(raw);
        if (!d.success || doc.doc_type !== 'proposal') return json({ error: 'Ação inválida.' }, 400);
        if (['accepted', 'refused'].includes(doc.status)) return json({ error: 'Esta proposta já teve uma decisão registrada.' }, 409);
        await admin.from('ai_documents').update({ status: d.data.decision, decided_at: new Date().toISOString(), decision_note: d.data.note || null }).eq('id', doc.id);
        await event(doc, d.data.decision === 'accepted' ? 'proposal_accepted' : 'proposal_refused', req, { note: d.data.note || null });
        await admin.from('notifications').insert({ user_id: doc.owner_id, type: 'ai_document', title: d.data.decision === 'accepted' ? 'Proposta aprovada' : 'Proposta recusada', message: `${doc.number} — ${doc.client_company || doc.client_name || ''}`, related_id: doc.id });
      } else if (action === 'public_sign') {
        const d = z.object({ signer_id: z.string().uuid(), name: z.string().trim().min(3).max(160), cpf: z.string().trim().min(11).max(18), image: z.string().startsWith('data:image/png;base64,').max(400000), kind: z.enum(['drawn', 'typed']), consent: z.literal(true) }).safeParse(raw);
        if (!d.success || doc.doc_type !== 'contract') return json({ error: 'Preencha nome, CPF, assinatura e marque a autorização.' }, 400);
        const { data: signers } = await admin.from('ai_document_signers').select('*').eq('document_id', doc.id).order('order_index');
        const me = signers?.find(s => s.id === d.data.signer_id);
        if (!me || me.party_role === 'contratado') return json({ error: 'Signatário inválido.' }, 403);
        if (me.status === 'signed') return json({ error: 'Esta assinatura já foi registrada.' }, 409);
        const pendingBefore = (signers || []).find(s => s.status !== 'signed' && s.order_index < me.order_index);
        if (pendingBefore) return json({ error: `Aguardando a assinatura de ${pendingBefore.name}.` }, 409);
        const hash = await sha256(doc.content);
        const consent = `Eu, ${d.data.name}, CPF ${d.data.cpf}, li e concordo com o documento ${doc.number} (versão ${hash.slice(0, 12)}) e autorizo a aplicação da minha assinatura eletrônica.`;
        await admin.from('ai_document_signers').update({ status: 'signed', signed_at: new Date().toISOString(), name: d.data.name, cpf: d.data.cpf, signature_kind: d.data.kind, signature_image: d.data.image, ip_address: ipOf(req), user_agent: req.headers.get('user-agent')?.slice(0, 300), content_hash: hash, consent_text: consent }).eq('id', me.id);
        if (!doc.content_hash) await admin.from('ai_documents').update({ content_hash: hash }).eq('id', doc.id);
        await event(doc, 'signature_completed', req, { signer: d.data.name });
        const status = await refreshSignStatus(doc.id);
        if (status === 'signed') {
          await event(doc, 'all_signed', req, {}, 'sistema');
          // Finalize on the signature event; downloads may retry a failed finalization without polling.
          await admin.functions.invoke('ai-document-certificates', { body: { action: 'public_download', slug: doc.slug, token: doc.access_token } });
        }
        await admin.from('notifications').insert({ user_id: doc.owner_id, type: 'ai_document', title: status === 'signed' ? 'Contrato totalmente assinado' : 'Nova assinatura recebida', message: `${doc.number} — ${d.data.name}`, related_id: doc.id });
      } else return json({ error: 'Ação desconhecida.' }, 400);
      const { data: fresh } = await admin.from('ai_documents').select('*').eq('id', doc.id).single();
      const { data: signers } = await admin.from('ai_document_signers').select('*').eq('document_id', doc.id).order('order_index');
      return json({ document: publicView(fresh, signers || []) });
    }

    // ---------- SUPER ADMIN ----------
    const user = await superAdmin(req);
    if (!user) return json({ error: 'Acesso exclusivo do Super Admin.' }, 403);
    const cfg = await settingsFor(user.id);
    if (['generate_proposal', 'generate_contract', 'extract', 'ai_edit'].includes(action)) {
      if (!cfg.enabled) return json({ error: 'A IA de documentos está desativada nas configurações.' }, 403);
      const since = new Date(); since.setDate(1); since.setHours(0, 0, 0, 0);
      const { count } = await admin.from('ai_document_events').select('id', { count: 'exact', head: true }).eq('owner_id', user.id).eq('event_type', 'ai_run').gte('created_at', since.toISOString());
      if ((count || 0) >= cfg.monthly_limit) return json({ error: 'Limite mensal de execuções da IA atingido.' }, 429);
    }
    const sys = `Você é especialista em documentos comerciais e jurídicos brasileiros. Tom: ${cfg.tone}. ${cfg.global_instructions || ''}\n${RULES}`;
    const logRun = (kind: string, docId?: string) => docId ? admin.from('ai_document_events').insert({ document_id: docId, owner_id: user.id, event_type: 'ai_run', actor: user.email, metadata: { kind } }) : null;

    if (action === 'generate_proposal') {
      const d = z.object({ fields: z.record(z.string().max(5000)), briefing: z.string().max(20000).default('') }).safeParse(raw);
      if (!d.success) return json({ error: 'Dados inválidos.' }, 400);
      const input = `Elabore uma PROPOSTA COMERCIAL clara, persuasiva e objetiva, com seções: Apresentação, Contexto/Objetivo, Solução proposta, Escopo e entregáveis, Cronograma, Investimento e condições de pagamento, Validade, Garantias e condições, Próximos passos.\n\nDados informados:\n${Object.entries(d.data.fields).filter(([, v]) => v).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\nBriefing livre:\n${d.data.briefing}`;
      const r = await runText(sys, input);
      return json(r);
    }
    if (action === 'generate_contract') {
      const d = z.object({ source_text: z.string().min(20).max(80000), template_body: z.string().max(60000).default(''), template_name: z.string().max(200).default(''), extracted: z.record(z.any()).default({}) }).safeParse(raw);
      if (!d.success) return json({ error: 'Envie a proposta de origem.' }, 400);
      const input = `Gere um CONTRATO completo para revisão a partir da proposta abaixo, usando o modelo "${d.data.template_name}" como estrutura jurídica de referência (preserve suas cláusulas importantes e preencha os campos variáveis). Não altere valores, escopo ou condições comerciais da proposta. Marque com ⚠️ REVISAR as cláusulas que exigem revisão humana. Inclua ao final a área de assinaturas das partes (CONTRATADO e CONTRATANTE) apenas com nome e documento, sem simular assinaturas.\n\nDADOS CONFIRMADOS:\n${JSON.stringify(d.data.extracted)}\n\nMODELO:\n${d.data.template_body}\n\nPROPOSTA:\n${d.data.source_text}`;
      return json(await runText(sys, input));
    }
    if (action === 'extract') {
      const d = z.object({ text: z.string().max(80000).optional(), file_base64: z.string().max(14_000_000).optional(), mime: z.string().max(100).optional() }).safeParse(raw);
      if (!d.success || (!d.data.text && !d.data.file_base64)) return json({ error: 'Envie um arquivo ou texto.' }, 400);
      const text = d.data.text || await extractFile(d.data.file_base64!, d.data.mime || 'application/pdf');
      if (text.trim().length < 20) return json({ error: 'Não consegui ler texto neste arquivo.' }, 422);
      return json({ text, extracted: await structured(text) });
    }
    if (action === 'ai_edit') {
      const d = z.object({ text: z.string().min(1).max(60000), instruction: z.string().min(2).max(500), document_id: z.string().uuid().optional() }).safeParse(raw);
      if (!d.success) return json({ error: 'Selecione o trecho e a ação.' }, 400);
      const r = await runText(sys + '\nResponda somente com o trecho reescrito (sem explicações), seguido de ---AVISOS--- e observações.', `Ação: ${d.data.instruction}\n\nTrecho:\n${d.data.text}`);
      await logRun('edit', d.data.document_id);
      return json(r);
    }
    if (action === 'admin_sign') {
      const d = z.object({ document_id: z.string().uuid(), signature_id: z.string().uuid(), consent: z.literal(true) }).safeParse(raw);
      if (!d.success) return json({ error: 'Escolha a assinatura e confirme a autorização.' }, 400);
      const { data: doc } = await admin.from('ai_documents').select('*').eq('id', d.data.document_id).maybeSingle();
      const { data: sig } = await admin.from('ai_saved_signatures').select('*').eq('id', d.data.signature_id).eq('owner_id', user.id).maybeSingle();
      if (!doc || !sig || doc.doc_type !== 'contract') return json({ error: 'Documento ou assinatura não encontrados.' }, 404);
      if (!doc.approved_at) return json({ error: 'Aprove o contrato antes de assinar.' }, 409);
      const hash = await sha256(doc.content);
      const { data: existing } = await admin.from('ai_document_signers').select('*').eq('document_id', doc.id).eq('party_role', 'contratado').maybeSingle();
      if (existing?.status === 'signed') return json({ error: 'A parte contratada já assinou.' }, 409);
      const row = { document_id: doc.id, owner_id: user.id, party_role: 'contratado', name: sig.holder_name, cpf: sig.cpf, email: sig.email || user.email, order_index: 0, status: 'signed', signed_at: new Date().toISOString(), signature_kind: sig.kind, signature_image: sig.image, ip_address: ipOf(req), user_agent: req.headers.get('user-agent')?.slice(0, 300), content_hash: hash, consent_text: `Autorização expressa de ${sig.holder_name} para aplicar a assinatura "${sig.label}" somente no documento ${doc.number} (versão ${hash.slice(0, 12)}).` };
      if (existing) await admin.from('ai_document_signers').update(row).eq('id', existing.id); else await admin.from('ai_document_signers').insert(row);
      await admin.from('ai_documents').update({ content_hash: hash }).eq('id', doc.id);
      await admin.from('ai_document_events').insert({ document_id: doc.id, owner_id: user.id, event_type: 'signature_completed', actor: user.email, metadata: { signer: sig.holder_name, contratado: true }, ip_address: ipOf(req) });
      const st = await refreshSignStatus(doc.id);
      return json({ ok: true, status: st });
    }
    return json({ error: 'Ação desconhecida.' }, 400);
  } catch (e) {
    console.error('ai-documents', e);
    if (e instanceof GatewayError) {
      if (e.httpStatus === 402) return json({ error: 'Créditos de IA esgotados no workspace.' }, 402);
      if (e.httpStatus === 429) return json({ error: 'Muitas solicitações à IA. Aguarde um pouco.' }, 429);
      return json({ error: 'A IA não conseguiu concluir. Tente novamente.' }, 502);
    }
    return json({ error: 'Erro interno.' }, 500);
  }
});
