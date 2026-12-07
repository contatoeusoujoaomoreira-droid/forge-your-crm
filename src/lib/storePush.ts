import { supabase } from '@/integrations/supabase/client';
function applicationKey(value:string):Uint8Array<ArrayBuffer>{const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/'));const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes;}
export function pushSupported(){return window.isSecureContext&&'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;}
export async function enableStorePush(){
 if(!pushSupported())throw new Error('Este navegador não oferece notificações push.');
 if(await Notification.requestPermission()!=='granted')throw new Error('Permissão não concedida.');
 const {data,error}=await supabase.functions.invoke('store-push',{body:{action:'config'}});if(error||!data?.publicKey)throw new Error('Não foi possível preparar as notificações.');
 const registration=await navigator.serviceWorker.register('/omni-push-sw.js');
 await navigator.serviceWorker.ready;
 const subscription=await registration.pushManager.getSubscription()||await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:applicationKey(data.publicKey)});
 const saved=await supabase.functions.invoke('store-push',{body:{action:'subscribe',subscription:subscription.toJSON()}});
 if(saved.error||!saved.data?.ok)throw new Error(saved.data?.error||'Não foi possível cadastrar este dispositivo.');
 return subscription;
}
export async function disableStorePush(){
 if(!('serviceWorker'in navigator))return;
 const registrations=await navigator.serviceWorker.getRegistrations();
 for(const reg of registrations){const worker=reg.active||reg.waiting||reg.installing;if(!worker?.scriptURL.endsWith('/omni-push-sw.js'))continue;
  const sub=await reg.pushManager.getSubscription();if(sub){const {data,error}=await supabase.functions.invoke('store-push',{body:{action:'unsubscribe',endpoint:sub.endpoint}});if(error||!data?.ok)throw new Error('Não foi possível desligar as notificações.');await sub.unsubscribe();}
 }
}
export async function testStorePush(){const {data,error}=await supabase.functions.invoke('store-push',{body:{action:'test'}});if(error||!data?.sent)throw new Error('Nenhum dispositivo recebeu o teste. Ative as notificações primeiro.');}