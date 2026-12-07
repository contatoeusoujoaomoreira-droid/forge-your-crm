import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { newsletterInput, NEWSLETTER_HOURLY_LIMIT } from '../_shared/storeNewsletter.ts';
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método inválido' }, 405);
  try {
    const b = newsletterInput(await req.json());
    if (!b) return json({ error: 'Informe nome, e-mail válido e autorização.' }, 400);
    if (b.honeypot) return json({ ok: true });
    const url = Deno.env.get('SUPABASE_URL'), key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return json({ error: 'Cadastro indisponível.' }, 503);
    const admin = createClient(url, key);
    const { data: store, error: storeError } = await admin.from('store_settings').select('user_id,storefront_config').eq('slug', b.slug).eq('is_published', true).maybeSingle();
    if (storeError || !store || store.storefront_config?.show_newsletter !== true) return json({ error: 'Cadastro indisponível nesta loja.' }, 404);
    const ip = (req.headers.get('x-forwarded-for') || req.headers.get('cf-connecting-ip') || 'unknown').split(',')[0].trim();
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${store.user_id}:${ip}`));
    const fingerprint = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2, '0')).join('');
    const { count, error: countError } = await admin.from('leads').select('id', { count: 'exact', head: true }).eq('user_id', store.user_id).eq('source', 'store_newsletter').eq('ip_address', fingerprint).gte('created_at', new Date(Date.now() - 3600000).toISOString());
    if (countError) return json({ error: 'Cadastro indisponível.' }, 503);
    if ((count || 0) >= NEWSLETTER_HOURLY_LIMIT) return json({ error: 'Muitas tentativas. Tente novamente mais tarde.' }, 429);
    // Never expose existing contacts or overwrite their authorization, name or sales history.
    const { data: existing, error: lookupError } = await admin.from('leads').select('id').eq('user_id', store.user_id).eq('email', b.email).limit(1);
    if (lookupError) return json({ error: 'Cadastro indisponível.' }, 503);
    if (!existing?.length) {
      const { error } = await admin.from('leads').insert({ user_id: store.user_id, name: b.name, email: b.email, source: 'store_newsletter', ip_address: fingerprint, notes: `Autorizou receber novidades por e-mail em ${new Date().toISOString()}. Origem: loja ${b.slug}. Não autoriza mensagens de WhatsApp.`, tags: ['newsletter-loja'] });
      if (error) return json({ error: 'Não foi possível cadastrar. Tente novamente.' }, 400);
    }
    return json({ ok: true });
  } catch { return json({ error: 'Não foi possível cadastrar. Tente novamente.' }, 400); }
});