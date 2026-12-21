import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3';
import { Buffer } from 'node:buffer';
import { jsPDF } from 'npm:jspdf@4.2.1';
import { renderDocumentPdf } from '../_shared/aidocs/pdf.ts';
import { CertificateError, inspectPfx, encryptCredential, decryptCredential, signPdfChain, hashText, hashBytes } from './crypto.ts';
import { assertFinalSignatures } from './finalization.ts';
const db = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
const secret = () => Deno.env.get('AI_DOCUMENT_CERTIFICATE_KEY') || '';
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const metadata = 'id,label,holder_name,issuer,valid_from,valid_until,created_at';
async function owner(req: Request) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer /, '');
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: ok } = await db.rpc('has_role', { _user_id: data.user.id, _role: 'super_admin' });
  return ok ? data.user : null;
}
function check(error: any) { if (error) throw new CertificateError('Não foi possível salvar. Tente novamente.'); }
async function buildFinal(doc: any, signers: any[], hash: string, clientChain: { credential: { pfx: string; password: string }; holder: string; reason: string }[] = []) {
  const bytes = new Uint8Array(renderDocumentPdf(jsPDF, doc, signers).output('arraybuffer'));
  const chain: typeof clientChain = [];
  let holder: string | null = null;
  if (signers.some(s => s.signature_kind === 'certificate_a1')) {
    const { data: auth } = await db.from('ai_document_certificate_authorizations').select('*').eq('document_id', doc.id).eq('owner_id', doc.owner_id).maybeSingle();
    if (!auth || auth.content_hash !== hash) throw new CertificateError('Autorização A1 não encontrada para esta versão.');
    const { data: cert } = await db.from('ai_document_certificates').select('*').eq('id', auth.certificate_id).eq('owner_id', doc.owner_id).maybeSingle();
    if (!cert) throw new CertificateError('O certificado autorizado não está disponível.');
    holder = cert.holder_name;
    chain.push({ credential: await decryptCredential(cert.encrypted_payload, secret(), `${cert.owner_id}:${cert.id}`), holder: cert.holder_name, reason: 'Assinatura empresarial autorizada do contrato e suas evidências' });
  }
  chain.push(...clientChain);
  const signed = chain.length ? new Uint8Array(await signPdfChain(bytes, chain)) : bytes;
  return { document_id: doc.id, owner_id: doc.owner_id, pdf_base64: Buffer.from(signed).toString('base64'), pdf_sha256: await hashBytes(signed), certificate_holder: holder || clientChain[0]?.holder || null };
}
async function storeFinal(doc: any, result: any) {
  const { error: insertError } = await db.from('ai_document_final_pdfs').insert(result);
  if (insertError && insertError.code !== '23505') check(insertError);
  // Concurrent downloads always return the first committed artifact, never regenerate it.
  const { data: saved, error: readError } = await db.from('ai_document_final_pdfs').select('pdf_base64,pdf_sha256,certificate_holder').eq('document_id', doc.id).single();
  check(readError);
  return saved;
}
async function finalPdf(doc: any) {
  const { data: existing } = await db.from('ai_document_final_pdfs').select('pdf_base64,pdf_sha256,certificate_holder').eq('document_id', doc.id).maybeSingle();
  if (existing) return existing;
  const { data: signers, error } = await db.from('ai_document_signers').select('*').eq('document_id', doc.id).order('order_index');
  check(error);
  const hash = await hashText(doc.content);
  assertFinalSignatures(doc.status, signers || [], hash);
  if ((signers || []).some(s => s.signature_kind === 'certificate_a1_client')) throw new CertificateError('O PDF final com certificado do cliente não foi concluído. Peça ao cliente para assinar novamente.');
  return storeFinal(doc, await buildFinal(doc, signers || [], hash));
}
async function publicDoc(slug: string, token: string) {
  const { data: rows } = await db.from('ai_documents').select('*').or(`slug.eq.${slug},previous_slugs.cs.{${slug}}`).limit(1);
  const doc = rows?.[0];
  if (!doc || doc.access_token !== token) return { error: 'Documento não encontrado.', status: 404 };
  if (!doc.link_active) return { error: 'Este link foi desativado.', status: 410 };
  return { doc };
}
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  try {
    const raw = await req.json().catch(() => ({}));
    const slugToken = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/), token: z.string().min(16).max(128) });
    if (raw.action === 'public_download') {
      const parsed = slugToken.safeParse(raw);
      if (!parsed.success) return json({ error: 'Link inválido.' }, 400);
      const r = await publicDoc(parsed.data.slug, parsed.data.token);
      if (!r.doc) return json({ error: r.error }, r.status);
      return json({ ...(await finalPdf(r.doc)), filename: `${r.doc.number}-assinado.pdf` });
    }
    if (raw.action === 'public_sign_a1') {
      // O certificado do cliente é usado só nesta requisição e nunca é gravado.
      const p = slugToken.extend({ signer_id: z.string().uuid(), pfx: z.string().min(1).max(1_400_000).regex(/^[A-Za-z0-9+/]+={0,2}$/), password: z.string().max(256).optional().default(''), consent: z.literal(true) }).safeParse(raw);
      if (!p.success) return json({ error: 'Envie o arquivo .pfx e marque a autorização.' }, 400);
      const r = await publicDoc(p.data.slug, p.data.token);
      if (!r.doc) return json({ error: r.error }, r.status);
      const doc = r.doc;
      if (doc.doc_type !== 'contract' || !['sent', 'viewed', 'partially_signed', 'approved'].includes(doc.status)) return json({ error: 'Este contrato não está disponível para assinatura.' }, 409);
      if (doc.expires_at && new Date(doc.expires_at) < new Date()) return json({ error: 'Este link expirou.' }, 410);
      const { data: signers } = await db.from('ai_document_signers').select('*').eq('document_id', doc.id).order('order_index');
      const me = (signers || []).find(s => s.id === p.data.signer_id);
      if (!me || me.party_role === 'contratado') return json({ error: 'Signatário inválido.' }, 403);
      if (me.status === 'signed') return json({ error: 'Esta assinatura já foi registrada.' }, 409);
      const others = (signers || []).filter(s => s.id !== me.id && s.status !== 'signed');
      if (others.length) return json({ error: `A assinatura com certificado fecha o contrato, então precisa ser a última. Aguarde: ${others.map(s => s.name).join(', ')}.` }, 409);
      // Senha colada com espaço sobrando nas pontas é o erro mais comum: tenta como digitada e, se falhar, sem os espaços.
      let pfxPassword = p.data.password; let info: ReturnType<typeof inspectPfx>;
      try { info = inspectPfx(p.data.pfx, pfxPassword); } catch (e) { if (pfxPassword.trim() === pfxPassword) throw e; pfxPassword = pfxPassword.trim(); info = inspectPfx(p.data.pfx, pfxPassword); }
      const hash = await hashText(doc.content);
      const now = new Date().toISOString();
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
      const consent = `Eu, ${info.holder_name}, assino o documento ${doc.number} (versão SHA-256 ${hash}) com meu certificado digital A1 emitido por ${info.issuer}.`;
      const patch = { status: 'signed', signed_at: now, name: info.holder_name, signature_kind: 'certificate_a1_client', signature_image: null, ip_address: ip, user_agent: req.headers.get('user-agent')?.slice(0, 300) || null, content_hash: hash, consent_text: consent };
      const finalSigners = (signers || []).map(s => s.id === me.id ? { ...s, ...patch } : s);
      // Gera e assina o PDF antes de gravar: se o certificado falhar, nada é registrado.
      assertFinalSignatures('signed', finalSigners, hash);
      const result = await buildFinal({ ...doc, status: 'signed', signed_at: now, content_hash: hash }, finalSigners, hash, [{ credential: { pfx: p.data.pfx, password: pfxPassword }, holder: info.holder_name, reason: 'Assinatura do contratante com certificado digital A1' }]);
      const { error: e1 } = await db.from('ai_document_signers').update(patch).eq('id', me.id).neq('status', 'signed'); check(e1);
      const { error: e2 } = await db.from('ai_documents').update({ status: 'signed', signed_at: now, content_hash: hash }).eq('id', doc.id); check(e2);
      const saved = await storeFinal(doc, result);
      await db.from('ai_document_events').insert([{ document_id: doc.id, owner_id: doc.owner_id, event_type: 'signature_completed', actor: 'cliente', ip_address: ip, metadata: { signer: info.holder_name, certificado_a1_cliente: true } }, { document_id: doc.id, owner_id: doc.owner_id, event_type: 'all_signed', actor: 'sistema', metadata: {} }]);
      await db.from('notifications').insert({ user_id: doc.owner_id, type: 'ai_document', title: 'Contrato totalmente assinado', message: `${doc.number} — ${info.holder_name} (certificado A1)`, related_id: doc.id });
      return json({ ...saved, filename: `${doc.number}-assinado.pdf` });
    }
    const user = await owner(req);
    if (!user) return json({ error: 'Acesso exclusivo do Super Admin.' }, 403);
    if (raw.action === 'list') {
      const { data, error } = await db.from('ai_document_certificates').select(metadata).eq('owner_id', user.id).order('created_at', { ascending: false });
      check(error); return json({ certificates: data || [] });
    }
    if (raw.action === 'save') {
      const p = z.object({ label: z.string().trim().min(2).max(120), pfx: z.string().min(1).max(1_400_000).regex(/^[A-Za-z0-9+/]+={0,2}$/), password: z.string().max(256).optional().default(''), consent: z.literal(true) }).safeParse(raw);
      if (!p.success) return json({ error: 'Envie o .pfx e autorize o armazenamento protegido.' }, 400);
      const info = inspectPfx(p.data.pfx, p.data.password);
      const id = crypto.randomUUID();
      const encrypted_payload = await encryptCredential({ pfx: p.data.pfx, password: p.data.password }, secret(), `${user.id}:${id}`);
      const { data, error } = await db.from('ai_document_certificates').insert({ id, owner_id: user.id, label: p.data.label, ...info, encrypted_payload }).select(metadata).single();
      check(error); return json({ certificate: data });
    }
    if (raw.action === 'delete') {
      const p = z.object({ certificate_id: z.string().uuid() }).safeParse(raw);
      if (!p.success) return json({ error: 'Certificado inválido.' }, 400);
      const { data: uses } = await db.from('ai_document_certificate_authorizations').select('document_id').eq('certificate_id', p.data.certificate_id).eq('owner_id', user.id);
      for (const use of uses || []) {
        const { data: final } = await db.from('ai_document_final_pdfs').select('document_id').eq('document_id', use.document_id).maybeSingle();
        if (!final) return json({ error: 'Há contrato aguardando o PDF final com este certificado. Finalize-o antes de excluir.' }, 409);
      }
      const { error: a } = await db.from('ai_document_certificate_authorizations').delete().eq('certificate_id', p.data.certificate_id).eq('owner_id', user.id); check(a);
      const { error } = await db.from('ai_document_certificates').delete().eq('id', p.data.certificate_id).eq('owner_id', user.id); check(error);
      return json({ ok: true });
    }
    if (raw.action === 'authorize') {
      const p = z.object({ document_id: z.string().uuid(), certificate_id: z.string().uuid(), consent: z.literal(true) }).safeParse(raw);
      if (!p.success) return json({ error: 'Escolha o certificado e autorize este contrato.' }, 400);
      const { data: doc } = await db.from('ai_documents').select('*').eq('id', p.data.document_id).eq('owner_id', user.id).maybeSingle();
      const { data: cert } = await db.from('ai_document_certificates').select('*').eq('id', p.data.certificate_id).eq('owner_id', user.id).maybeSingle();
      if (!doc || !cert) return json({ error: 'Contrato ou certificado não encontrado.' }, 404);
      const credential = await decryptCredential(cert.encrypted_payload, secret(), `${user.id}:${cert.id}`);
      inspectPfx(credential.pfx, credential.password);
      const hash = await hashText(doc.content);
      const consent = `Autorizo o certificado A1 de ${cert.holder_name} exclusivamente para o PDF final do contrato ${doc.number}, versão SHA-256 ${hash}, incluindo as evidências das demais assinaturas. O selo digital será aplicado após todas as partes assinarem.`;
      const { error } = await db.rpc('authorize_ai_document_a1', { p_document_id: doc.id, p_owner_id: user.id, p_certificate_id: cert.id, p_content: doc.content, p_hash: hash, p_consent: consent, p_ip: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null, p_user_agent: req.headers.get('user-agent')?.slice(0, 300) || null });
      if (error) return json({ error: 'Não foi possível autorizar: confira se o contrato está aprovado, possui cliente signatário e a empresa ainda não assinou.' }, 409);
      await db.from('ai_document_events').insert({ document_id: doc.id, owner_id: user.id, event_type: 'signature_completed', actor: user.email, metadata: { signer: cert.holder_name, certificado_a1: true } });
      return json({ ok: true });
    }
    if (raw.action === 'download') {
      const p = z.object({ document_id: z.string().uuid() }).safeParse(raw);
      if (!p.success) return json({ error: 'Contrato inválido.' }, 400);
      const { data: doc } = await db.from('ai_documents').select('*').eq('id', p.data.document_id).eq('owner_id', user.id).maybeSingle();
      if (!doc) return json({ error: 'Contrato não encontrado.' }, 404);
      return json({ ...(await finalPdf(doc)), filename: `${doc.number}-assinado.pdf` });
    }
    return json({ error: 'Ação desconhecida.' }, 400);
  } catch (e) {
    // Never log the request, decrypted credentials, or library errors carrying PFX internals.
    return json({ error: e instanceof CertificateError ? e.message : 'Não foi possível concluir a assinatura digital. Confira o certificado e tente novamente.' }, 422);
  }
});
