import {isPaid} from '../../supabase/functions/_shared/storeCommerce';
export function salesSummary(orders:any[]){
 const paid=orders.filter(o=>o.status!=='cancelado'&&isPaid(o.payment_status));
 const channels:Record<string,number>={};const methods:Record<string,number>={};const items=new Map<string,{id:string;name:string;qty:number;revenue:number}>();
 for(const o of paid){channels[o.channel||'manual']=(channels[o.channel||'manual']||0)+Number(o.total);methods[o.payment_method||'não informado']=(methods[o.payment_method||'não informado']||0)+Number(o.total);for(const i of o.items||[]){const key=i.id||i.name;const p=items.get(key)||{id:key,name:i.name,qty:0,revenue:0};p.qty+=Number(i.qty);p.revenue+=Number(i.qty)*Number(i.unit_price);items.set(key,p);}}
 const revenue=paid.reduce((n,o)=>n+Number(o.total),0);const ranked=[...items.values()].sort((a,b)=>b.revenue-a.revenue);const itemTotal=ranked.reduce((n,i)=>n+i.revenue,0);let accumulated=0;
 const abc=ranked.map(i=>{const before=accumulated;accumulated+=itemTotal?i.revenue/itemTotal*100:0;return {...i,share:itemTotal?i.revenue/itemTotal*100:0,cumulative:accumulated,class:before<80?'A':before<95?'B':'C'};});
 return {paid,revenue,ticket:paid.length?revenue/paid.length:0,channels,methods,abc,cancelled:orders.filter(o=>o.status==='cancelado').length};
}