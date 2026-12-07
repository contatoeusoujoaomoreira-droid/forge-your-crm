import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import webpush from 'npm:web-push@3.6.7';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { allowedPushEndpoint } from '../_shared/pushPolicy.ts';
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
const uuid=(s:unknown)=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
 if(req.method!=='POST')return json({error:'Método não permitido'},405);
 try {
  const url=Deno.env.get('SUPABASE_URL');const serviceKey=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');const anon=Deno.env.get('SUPABASE_ANON_KEY');
  if(!url||!serviceKey||!anon)return json({error:'Serviço de notificações indisponível'},503);
  const service=createClient(url,serviceKey);
  const b=await req.json();
  let userId:string|undefined;
  if(b.action!=='dispatch'){
   const header=req.headers.get('Authorization');if(!header?.startsWith('Bearer '))return json({error:'Faça login'},401);
   const client=createClient(url,anon);const {data,error}=await client.auth.getClaims(header.slice(7));
   if(error||!data?.claims?.sub)return json({error:'Faça login'},401);userId=data.claims.sub;
  }
  let {data:keys,error:keyError}=await service.from('store_push_credentials').select('*').eq('singleton',true).maybeSingle();
  if(keyError)throw keyError;
  if(!keys&&b.action==='config'){
   const generated=webpush.generateVAPIDKeys();
   const {error}=await service.from('store_push_credentials').upsert({singleton:true,public_key:generated.publicKey,private_key:generated.privateKey,dispatch_url:`${url}/functions/v1/store-push`},{onConflict:'singleton',ignoreDuplicates:true});
   if(error)throw error;
   const result=await service.from('store_push_credentials').select('*').eq('singleton',true).single();if(result.error)throw result.error;keys=result.data;
  }
  if(!keys)return json({error:'Ative as notificações primeiro'},409);
  if(b.action==='config')return json({publicKey:keys.public_key});
  if(b.action==='subscribe'){
   const sub=b.subscription;
   if(!sub||!allowedPushEndpoint(sub.endpoint)||typeof sub.keys?.p256dh!=='string'||typeof sub.keys?.auth!=='string'||! /^[A-Za-z0-9_-]{80,100}$/.test(sub.keys.p256dh)||! /^[A-Za-z0-9_-]{20,30}$/.test(sub.keys.auth))return json({error:'Assinatura de dispositivo inválida'},400);
   const {count,error:countError}=await service.from('user_push_subscriptions').select('id',{count:'exact',head:true}).eq('user_id',userId);if(countError)throw countError;
   if((count||0)>=10){const {data:existing}=await service.from('user_push_subscriptions').select('id').eq('user_id',userId).eq('endpoint',sub.endpoint).maybeSingle();if(!existing)return json({error:'Limite de 10 dispositivos atingido. Remova um dispositivo antes de cadastrar outro.'},409);}
   // A subscription can belong to only the currently authenticated account in this browser.
   const {error:removeError}=await service.from('user_push_subscriptions').delete().eq('endpoint',sub.endpoint).neq('user_id',userId);if(removeError)throw removeError;
   const {error}=await service.from('user_push_subscriptions').upsert({user_id:userId,endpoint:sub.endpoint,subscription:sub},{onConflict:'user_id,endpoint'});if(error)throw error;
   return json({ok:true});
  }
  if(b.action==='unsubscribe'){
   if(typeof b.endpoint!=='string')return json({error:'Dispositivo inválido'},400);
   const {error}=await service.from('user_push_subscriptions').delete().eq('user_id',userId).eq('endpoint',b.endpoint);if(error)throw error;return json({ok:true});
  }
  if(b.action!=='test'&&b.action!=='dispatch')return json({error:'Ação inválida'},400);
  let order:any=null;
  if(b.action==='dispatch'){
   if(!uuid(b.order_id))return json({error:'Pedido inválido'},400);
   const actual=req.headers.get('x-omni-push-signature')||'';const expected=createHmac('sha256',keys.private_key).update(b.order_id).digest('hex');
   if(actual.length!==expected.length||!timingSafeEqual(new TextEncoder().encode(actual),new TextEncoder().encode(expected)))return json({error:'Não autorizado'},401);
   const {data,error}=await service.from('store_orders').select('id,user_id,order_no,status,created_at').eq('id',b.order_id).single();if(error)throw error;
   order=data;userId=data.user_id;
   if(!['novo','pending'].includes(data.status))return json({skipped:true});
  }
  const {data:subs,error}=await service.from('user_push_subscriptions').select('id,endpoint,subscription').eq('user_id',userId).limit(10);if(error)throw error;
  const payload=JSON.stringify({title:order?'Novo pedido':'Omni Vendas',body:order?`Pedido #${order.order_no} aguardando atendimento`:'Notificação de teste recebida.',tag:order?`order-${order.id}`:'omni-test',url:'/dashboard?tab=orders'});
  webpush.setVapidDetails('https://omnibuildercrm.online',keys.public_key,keys.private_key);
  let sent=0;let failed=0;
  for(const sub of subs||[]){if(!allowedPushEndpoint(sub.endpoint)){failed++;continue;}
   try{await webpush.sendNotification(sub.subscription,payload,{TTL:300,timeout:10000});sent++;}
   catch(e){failed++;const status=(e as {statusCode?:number}).statusCode;if(status===404||status===410)await service.from('user_push_subscriptions').delete().eq('id',sub.id).eq('user_id',userId);}
  }
  return json({sent,failed});
 }catch{return json({error:'Não foi possível processar a notificação'},500);}
});