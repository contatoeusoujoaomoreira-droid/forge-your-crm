import { useEffect, useRef, useState } from 'react';

/** Rascunho local: guarda o formulário no navegador para recuperar após travamento. */
export function useLocalDraft<T>(key: string | null, value: T, hasContent: boolean) {
  const [pending, setPending] = useState<{ data: T; at: string } | null>(null);
  const ready = useRef(false);
  useEffect(() => {
    if (!key) return;
    try { const raw = localStorage.getItem(key); if (raw) setPending(JSON.parse(raw)); } catch { /* ignore */ }
    ready.current = true;
  }, [key]);
  useEffect(() => {
    if (!key || !ready.current || pending || !hasContent) return;
    const t = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify({ data: value, at: new Date().toISOString() })); } catch { /* cheio */ } }, 400);
    return () => clearTimeout(t);
  }, [key, value, hasContent, pending]);
  const clear = () => { if (key) localStorage.removeItem(key); setPending(null); };
  return { pending, dismiss: () => setPending(null), clear };
}
