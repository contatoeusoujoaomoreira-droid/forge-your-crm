import { supabase } from '@/integrations/supabase/client';
export type SavedCertificate = { id: string; label: string; holder_name: string; issuer: string; valid_from: string; valid_until: string };
export async function certificateCall<T = any>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.functions.invoke('ai-document-certificates', { body: { action, ...body } });
  if (error) {
    let message = 'Não foi possível concluir.';
    try { message = (await error.context.json()).error || message; } catch { /* sem corpo */ }
    throw new Error(message);
  }
  return data as T;
}
export function saveFinalPdf(result: { pdf_base64: string; filename: string }) {
  const binary = atob(result.pdf_base64);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const link = document.createElement('a'); link.href = url; link.download = result.filename; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}
