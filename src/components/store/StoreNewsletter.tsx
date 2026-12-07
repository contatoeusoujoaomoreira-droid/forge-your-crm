import { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
export default function StoreNewsletter({ store, preview = false }: { store: any; preview?: boolean }) {
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [website, setWebsite] = useState('');
  const [consent, setConsent] = useState(false), [busy, setBusy] = useState(false), [done, setDone] = useState(false), [error, setError] = useState('');
  if (store.storefront_config?.show_newsletter !== true) return null;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (preview || busy || !consent) return;
    setBusy(true); setError('');
    try { const { data, error: failure } = await supabase.functions.invoke('store-newsletter', { body: { slug: store.slug, name, email, consent, website } }); if (failure || !data?.ok) { setError(data?.error || 'Não foi possível cadastrar. Tente novamente.'); } else setDone(true); } catch { setError('Não foi possível cadastrar. Tente novamente.'); } finally { setBusy(false); }
  };
  return <section className="store-newsletter border-y border-border"><div className="max-w-7xl mx-auto px-4 py-8 md:py-10 grid md:grid-cols-2 gap-6 items-center"><div className="space-y-2"><Mail className="h-7 w-7 text-primary" /><h2 className="text-2xl font-bold">{store.storefront_config.newsletter_title || 'Novidades da nossa loja'}</h2><p className="text-sm leading-relaxed text-muted-foreground">{store.storefront_config.newsletter_text || 'Receba novidades e ofertas por e-mail.'}</p></div>{done ? <p role="status" className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5 text-primary" />Cadastro recebido. Obrigado!</p> : <form onSubmit={submit} className="space-y-3"><div className="grid sm:grid-cols-2 gap-3"><Input aria-label="Nome para receber novidades" placeholder="Seu nome" required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} /><Input aria-label="E-mail para receber novidades" placeholder="Seu e-mail" type="email" required maxLength={200} value={email} onChange={e => setEmail(e.target.value)} /></div><input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={website} onChange={e => setWebsite(e.target.value)} /><label className="flex gap-2 items-start text-xs leading-relaxed"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5" required />Autorizo receber novidades e ofertas desta loja por e-mail.</label>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}<Button type="submit" className="store-buy-button w-full sm:w-auto" disabled={busy || !consent || preview}>{busy ? 'Cadastrando...' : 'Quero receber novidades'}</Button></form>}</div></section>;
}