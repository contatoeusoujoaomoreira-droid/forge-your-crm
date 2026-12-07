import {useEffect,useRef,useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {useAuth} from '@/contexts/AuthContext';
import {Button} from '@/components/ui/button';
import {Switch} from '@/components/ui/switch';
import {Label} from '@/components/ui/label';
import {Slider} from '@/components/ui/slider';
import {Badge} from '@/components/ui/badge';
import {Volume2,Bell,BellOff} from 'lucide-react';
import {toast} from 'sonner';
import {readLedger} from '@/lib/readLedger';
import {readPrintPreferences} from '@/lib/printPreferences';
import {printReceipt} from '@/lib/store';
import {enableStorePush,disableStorePush,testStorePush,pushSupported} from '@/lib/storePush';
type Settings={enabled:boolean;loop:boolean;volume:number;tone:string};
const defaults:Settings={enabled:false,loop:true,volume:80,tone:'register'};
const tones=[['ding','Ding moderno'],['bell','Sino duplo'],['soft','Alerta suave'],['register','Caixa registradora']];
let audio:AudioContext|undefined;
async function sound(s:Settings){
 audio=audio||new AudioContext();await audio.resume();if(audio.state!=='running')return;
 const frequencies:Record<string,number[]>={ding:[587.33,880],bell:[880,880],soft:[440,523.25],register:[1320,1760,2200]};
 (frequencies[s.tone]||frequencies.register).forEach((frequency,i)=>{
  if(!audio)return;const oscillator=audio.createOscillator();const gain=audio.createGain();const at=audio.currentTime+i*.18;
  oscillator.type=s.tone==='register'?'triangle':'sine';oscillator.frequency.setValueAtTime(frequency,at);gain.gain.setValueAtTime(Math.max(0,Math.min(100,s.volume))/100*.15,at);gain.gain.exponentialRampToValueAtTime(.0001,at+(s.tone==='soft'?.5:.3));oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(at);oscillator.stop(at+.55);
 });
}
function read(userId?:string):Settings{try{return {...defaults,...JSON.parse(localStorage.getItem(`order-alerts-${userId}`)||'{}')};}catch{return {...defaults};}}
/** One private data-free subscription for the entire signed-in dashboard. */
export function useOperationalAlerts(){
 const {user}=useAuth();const [settings,setSettings]=useState(()=>read(user?.id));const settingsRef=useRef(settings);settingsRef.current=settings;
 const [counts,setCounts]=useState({pending:0,route:0});const [connected,setConnected]=useState(false);
 useEffect(()=>{const update=()=>setSettings(read(user?.id));update();window.addEventListener('omni-alert-settings',update);return()=>window.removeEventListener('omni-alert-settings',update);},[user?.id]);
 useEffect(()=>{
  if(!user)return;let live=true;let initialized=false;let timer:number|undefined;let fetching=false;let again=false;const seen=new Set<string>();
  const load=async()=>{
   if(fetching){again=true;return;}fetching=true;
   try{
    const {data,error}=await readLedger(()=>supabase.from('store_orders').select('id,status,order_no').eq('user_id',user.id).not('status','in','(cancelado,entregue,concluído)').order('created_at').order('id'));
    if(error||!live)return;
    const pending=data.filter(o=>['novo','pending','em análise comercial','aguardando confirmação','aguardando pagamento'].includes(o.status));
    setCounts({pending:pending.length,route:data.filter(o=>o.status==='em transporte').length});
    const fresh=initialized?pending.filter(o=>!seen.has(o.id)):[];
    data.forEach(o=>seen.add(o.id));initialized=true;
    if(fresh.length&&settingsRef.current.enabled)void sound(settingsRef.current).catch(()=>{});
    const printing=readPrintPreferences(user.id);
    if(fresh.length&&printing.autoOrders){
     const [{data:orders,error:orderError},{data:store}]=await Promise.all([supabase.from('store_orders').select('*').eq('user_id',user.id).in('id',fresh.map(o=>o.id)),supabase.from('store_settings').select('store_name,whatsapp,storefront_config').eq('user_id',user.id).maybeSingle()]);
     if(!orderError&&live)for(const order of orders||[])printReceipt(order as any,store?.store_name,printing.paper,true,{kind:printing.kind,company:(store?.storefront_config as any)?.company,whatsapp:store?.whatsapp||''});
    }
   }finally{fetching=false;if(again&&live){again=false;void load();}}
  };
  const notify=()=>{window.dispatchEvent(new Event('omni-orders-changed'));clearTimeout(timer);timer=window.setTimeout(()=>void load(),250);};
  const channel=supabase.channel(`omni-orders:${user.id}`,{config:{private:true}}).on('broadcast',{event:'orders-changed'},notify).subscribe(status=>{if(!live)return;setConnected(status==='SUBSCRIBED');if(status==='SUBSCRIBED')notify();});
  void load();
  return()=>{live=false;clearTimeout(timer);setConnected(false);void supabase.removeChannel(channel);};
 },[user?.id]);
 useEffect(()=>{if(!settings.enabled||!settings.loop||!counts.pending)return;const title=document.title;const timer=window.setInterval(()=>{void sound(settings).catch(()=>{});document.title=document.title===title?`(${counts.pending}) NOVO PEDIDO!`:title;},3000);return()=>{clearInterval(timer);document.title=title;};},[counts.pending,settings]);
 return {...counts,connected};
}
export default function OrderAlerts(){
 const {user}=useAuth();const [s,setS]=useState(()=>read(user?.id));const [busy,setBusy]=useState(false);const [permission,setPermission]=useState(()=>typeof Notification!=='undefined'?Notification.permission:'default');const [subscribed,setSubscribed]=useState(false);
 useEffect(()=>{if(!pushSupported())return;void navigator.serviceWorker.getRegistrations().then(async regs=>{for(const reg of regs){if(reg.active?.scriptURL.endsWith('/omni-push-sw.js'))setSubscribed(!!await reg.pushManager.getSubscription());}});},[]);
 const save=(patch:Partial<Settings>)=>{const next={...s,...patch};setS(next);localStorage.setItem(`order-alerts-${user?.id}`,JSON.stringify(next));window.dispatchEvent(new Event('omni-alert-settings'));};
 const push=async(disable=false)=>{setBusy(true);try{if(disable){await disableStorePush();setSubscribed(false);}else{await enableStorePush();setSubscribed(true);toast.success('Notificações ativadas neste dispositivo.');}}catch(e){toast.error(e instanceof Error?e.message:'Não foi possível ativar as notificações.');}finally{setPermission(typeof Notification!=='undefined'?Notification.permission:'default');setBusy(false);}};
 return <section className="max-w-3xl space-y-6"><h2 className="text-2xl font-bold">Alertas e sons</h2>
  <div className="space-y-4 border-y border-border py-5"><Label className="flex items-center justify-between gap-3">Som de novos pedidos<Switch checked={s.enabled} onCheckedChange={v=>{save({enabled:v});if(v)void sound({...s,enabled:true}).catch(()=>toast.error('Seu navegador não liberou o som.'));}}/></Label><Label className="flex items-center justify-between gap-3">Repetir até aceitar os pedidos<Switch checked={s.loop} onCheckedChange={v=>save({loop:v})}/></Label>
   <div className="flex flex-wrap gap-3"><select aria-label="Tipo de som" value={s.tone} className="h-10 rounded-md border border-input bg-background px-3 text-sm" onChange={e=>save({tone:e.target.value})}>{tones.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select><Button variant="outline" onClick={()=>sound(s).catch(()=>toast.error('Som indisponível.'))}><Volume2 className="h-4 w-4 mr-2"/>Testar som</Button></div>
   <div className="max-w-md space-y-3"><Label>Volume {s.volume}%</Label><Slider aria-label="Volume do alerta" min={0} max={100} value={[s.volume]} onValueChange={([v])=>save({volume:v})}/></div>
  </div>
  <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Notificações neste dispositivo</h3><Badge variant={permission==='denied'?'destructive':'secondary'}>{permission==='granted'?'Permissão concedida':permission==='denied'?'Bloqueadas':'Permissão pendente'}</Badge></div>
   <div className="flex flex-wrap gap-2"><Button disabled={busy||!pushSupported()} onClick={()=>push(subscribed)}>{subscribed?<BellOff className="h-4 w-4 mr-2"/>:<Bell className="h-4 w-4 mr-2"/>}{busy?'Aguarde…':subscribed?'Desativar neste dispositivo':'Ativar Web Push'}</Button><Button variant="outline" disabled={!subscribed||busy} onClick={()=>testStorePush().then(()=>toast.success('Teste enviado.')).catch(e=>toast.error(e.message))}>Enviar teste</Button></div>
   {permission==='denied'&&<p className="text-sm text-destructive">Libere as notificações nas permissões deste site no navegador.</p>}
   {!pushSupported()&&<p className="text-sm text-muted-foreground">Notificações push não estão disponíveis neste navegador.</p>}
  </div>
 </section>;
}
