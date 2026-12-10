import { supabase } from '@/integrations/supabase/client';
import { docNumber, slugify } from '@/lib/aiDocuments';

export async function aiCall<T = any>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke('ai-documents', { body: { action, ...body } });
  if (error) { let m = 'Não foi possível concluir.'; try { m = (await (error as any).context.json()).error || m; } catch { /* sem corpo */ } throw new Error(m); }
  return data as T;
}

export async function uniqueSlug(base: string, ignoreId?: string) {
  const s = slugify(base);
  for (let i = 0; i < 50; i++) {
    const cand = i ? `${s}-${i + 1}` : s;
    const { data } = await supabase.from('ai_documents').select('id').or(`slug.eq.${cand},previous_slugs.cs.{${cand}}`).limit(1);
    if (!data?.length || data[0].id === ignoreId) return cand;
  }
  return `${s}-${Date.now().toString(36)}`;
}

export async function createDoc(ownerId: string, email: string | undefined, row: Record<string, any>) {
  const type = row.doc_type as 'proposal' | 'contract';
  const { count } = await supabase.from('ai_documents').select('id', { count: 'exact', head: true }).eq('doc_type', type);
  const number = docNumber(type, (count || 0) + 1);
  const slug = await uniqueSlug(`${type === 'proposal' ? 'proposta' : 'contrato'}-${row.client_company || row.client_name || number}`);
  const { data, error } = await supabase.from('ai_documents').insert({ ...row, owner_id: ownerId, number, slug, status: 'draft',
    versions: [{ at: new Date().toISOString(), by: email, note: 'Gerado pela IA', content: row.content }] } as any).select().single();
  if (error) throw error;
  await logEvent(data, 'created', email, { ai: true });
  return data;
}

export const logEvent = (doc: { id: string; owner_id?: string }, type: string, actor?: string, metadata: Record<string, unknown> = {}) =>
  supabase.from('ai_document_events').insert({ document_id: doc.id, owner_id: (doc as any).owner_id, event_type: type, actor: actor || null, metadata } as any);

export async function fileToBase64(f: File) {
  const buf = new Uint8Array(await f.arrayBuffer()); let bin = '';
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(bin);
}
