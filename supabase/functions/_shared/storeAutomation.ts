import {sendWhatsApp} from './members.ts';
import {commercialWindow, recoveryMinutes} from './storeTiming.ts';
export {commercialWindow} from './storeTiming.ts';
export const marketingPhone=(p:unknown)=>String(p||'').replace(/\D/g,'').slice(-11);
export const isAbandoned=(at:string,now=Date.now(),config:any={})=>now-Date.parse(at)>=recoveryMinutes(config)*60000;
export async function runStoreAutomation(admin:any,onlyUser:string,target:{cartId?:string;contactId?:string;rule?:string}){
 if(!onlyUser||(!target.cartId&&!target.contactId))return 0;
 const {data:stores}=await admin.from('store_settings').select('user_id,slug,custom_domain,storefront_config,is_published').eq('user_id',onlyUser);let sent=0;
 for(const store of stores||[]){const cfg=store.storefront_config?.commercial||{};if(!store.is_published||(!cfg.recovery_enabled&&!cfg.inactive_enabled&&!cfg.birthday_enabled)||!commercialWindow(cfg))continue;
 const {data:lease}=await admin.rpc('claim_store_automation',{p_user:store.user_id});if(!lease)continue;
 try {
 const dayStart=new Date();dayStart.setUTCHours(3,0,0,0);if(dayStart>new Date())dayStart.setUTCDate(dayStart.getUTCDate()-1);const since=dayStart.toISOString();
 const [{count:cartCount},{count:runCount}]=await Promise.all([admin.from('store_abandoned_carts').select('id',{head:true,count:'exact'}).eq('user_id',store.user_id).eq('status','sent').gte('sent_at',since),admin.from('store_commercial_runs').select('id',{head:true,count:'exact'}).eq('user_id',store.user_id).eq('status','sent').gte('sent_at',since)]);
 let used=Number(cartCount||0)+Number(runCount||0);const cap=Math.max(1,Math.min(100,Number(cfg.daily_limit)||20));
 const base=store.custom_domain?`https://${store.custom_domain}`:`https://omnibuildercrm.online/loja/${store.slug}`;
 let contactQuery=admin.from('store_marketing_contacts').select('*').eq('user_id',store.user_id).not('consent_at','is',null).is('revoked_at',null);
 if(target.contactId)contactQuery=contactQuery.eq('id',target.contactId);
 if(target.cartId){const {data:cartPhone}=await admin.from('store_abandoned_carts').select('phone').eq('id',target.cartId).eq('user_id',store.user_id).maybeSingle();if(!cartPhone)continue;contactQuery=contactQuery.eq('phone',cartPhone.phone);}
 const {data:contacts}=await contactQuery.limit(1);
 const allowed=new Map((contacts||[]).map((c:any)=>[marketingPhone(c.phone),c]));
 if(cfg.recovery_enabled&&target.cartId){const {data:carts}=await admin.from('store_abandoned_carts').select('*').eq('user_id',store.user_id).eq('id',target.cartId).eq('status','active').lte('last_activity_at',new Date(Date.now()-recoveryMinutes(cfg)*60000).toISOString()).limit(1);
 for(const cart of carts||[]){if(used>=cap)break;if(!allowed.has(marketingPhone(cart.phone)))continue;const {data:latest}=await admin.from('store_orders').select('id').eq('user_id',store.user_id).eq('customer_phone',cart.phone).neq('status','cancelado').gte('created_at',cart.last_activity_at).limit(1);if(latest?.length){await admin.from('store_abandoned_carts').update({status:'converted',recovered_order_id:latest[0].id}).eq('id',cart.id).eq('status','active');continue;}
 const {data:claimed}=await admin.from('store_abandoned_carts').update({status:'processing'}).eq('id',cart.id).eq('status','active').select('id').maybeSingle();if(!claimed)continue;
 const link=`${base}?recuperar=${cart.token}`;const text=String(cfg.recovery_text||'Olá {nome}! Sua cesta ficou salva. Se quiser continuar: {link}\nPara não receber mais mensagens, responda PARAR.').replace(/\{nome\}/g,cart.customer_name||'cliente').replace(/\{link\}/g,link);
 let ok=false;try{ok=await sendWhatsApp(admin,store.user_id,cart.phone,text,cfg.connection_id);}catch{}
 await admin.from('store_abandoned_carts').update({status:ok?'sent':'failed',sent_at:ok?new Date().toISOString():null,last_error:ok?null:'Envio não confirmado. Revise antes de tentar novamente.'}).eq('id',cart.id).eq('status','processing');if(ok){sent++;used++;}
 }}
 if(!target.contactId||(!cfg.inactive_enabled&&!cfg.birthday_enabled))continue;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const {data:orders}=await admin.from('store_orders').select('customer_phone,created_at,payment_status,status').eq('user_id',store.user_id).eq('customer_phone',(contacts||[])[0]?.phone||'').neq('status','cancelado').in('payment_status',['pago','paid']).order('created_at',{ascending:false}).limit(1);
 for(const contact of contacts||[]){if(used>=cap)break;const last=(orders||[]).find((o:any)=>marketingPhone(o.customer_phone)===marketingPhone(contact.phone));const inactive=last&&Date.now()-Date.parse(last.created_at)>Math.max(46,Number(cfg.inactive_days)||46)*864e5;
 const birthday=contact.birthday&&String(contact.birthday).slice(5)===today.slice(5);const rule=target.rule==='birthday'&&cfg.birthday_enabled&&birthday?'birthday':target.rule==='inactive'&&cfg.inactive_enabled&&inactive?'inactive':null;if(!rule)continue;const period=rule==='birthday'?today.slice(0,4):String(last?.created_at||'');
 const {data:claimed,error}=await admin.from('store_commercial_runs').insert({user_id:store.user_id,contact_id:contact.id,rule,period_key:period}).select('id').single();if(error||!claimed)continue;
 const fallback=rule==='birthday'?'Olá {nome}! Feliz aniversário! 🎉 A equipe deseja um ótimo dia.':'Olá {nome}! Sentimos sua falta. Confira as novidades da nossa loja: {link}';
 const text=String(cfg[rule+'_text']||fallback).replace(/\{nome\}/g,contact.customer_name||'cliente').replace(/\{link\}/g,base)+'\nPara não receber mais mensagens, responda PARAR.';
 let ok=false;try{ok=await sendWhatsApp(admin,store.user_id,contact.phone,text,cfg.connection_id);}catch{}
 await admin.from('store_commercial_runs').update({status:ok?'sent':'failed',sent_at:ok?new Date().toISOString():null}).eq('id',claimed.id);if(ok){sent++;used++;}
 }
 } finally {await admin.from('store_automation_locks').update({locked_until:new Date().toISOString()}).eq('user_id',store.user_id);}
 }
 return sent;
}
