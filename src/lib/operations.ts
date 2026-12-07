export const stages = [{id:'pending',label:'Novos / Pendentes'},{id:'preparing',label:'Em separação'},{id:'dispatch',label:'Prontos'},{id:'route',label:'Em rota'},{id:'done',label:'Concluídos'},{id:'cancelled',label:'Cancelados'}] as const;
export function orderStage(status:string) {if(status==='cancelado')return 'cancelled';if(['entregue','concluído'].includes(status))return 'done';if(status==='em transporte')return 'route';if(['separado','pronto para retirada','em expedição'].includes(status))return 'dispatch';if(['confirmado','em separação'].includes(status))return 'preparing';return 'pending';}
export function nextOrderStatus(status:string,pickup=false):string|null {if(['cancelado','entregue','concluído'].includes(status))return null;if(orderStage(status)==='pending')return 'em separação';if(['confirmado','em separação'].includes(status))return pickup?'pronto para retirada':'separado';if(status==='em transporte'||status==='pronto para retirada')return 'entregue';return pickup?'entregue':'em transporte';}
export function waitMinutes(at:string,now=Date.now()){return Math.max(0,Math.floor((now-Date.parse(at))/60000))||0;}
export function waitTone(minutes:number){return minutes<10?'normal':minutes<=25?'warning':'urgent';}
export function acceptanceWait(order:any):number|null {const accepted=(order.status_history||[]).find((h:any)=>['confirmado','em separação'].includes(h.to||h.status));return accepted?.at?waitMinutes(order.created_at,Date.parse(accepted.at)):null;}
export const rfmLabels={champions:'Campeões',loyal:'Fiéis',new:'Novos',risk:'Em risco',inactive:'Inativos',regular:'Em desenvolvimento'};
export function rfmSegment(days:number,frequency:number,spent:number):keyof typeof rfmLabels {if(days>90)return 'inactive';if(days>45&&frequency>1)return 'risk';if(days<15&&spent>500)return 'champions';if(days<30&&frequency>1)return 'loyal';if(frequency===1&&days<30)return 'new';return 'regular';}
export function expectedCash(opening:number,orders:any[],entries:any[]) {return Math.round((opening+orders.filter(o=>o.status!=='cancelado'&&['pago','paid','approved','completed'].includes(String(o.payment_status).toLowerCase())&&['dinheiro','cash'].includes(String(o.payment_method).toLowerCase())).reduce((s,o)=>s+Number(o.total||0),0)+entries.filter(e=>['supply','withdrawal'].includes(e.kind)).reduce((s,e)=>s+(e.kind==='supply'?1:-1)*Number(e.amount),0))*100)/100;}
export function financialResult(orders:any[],entries:any[]) {
 const paid=orders.filter(o=>o.status!=='cancelado'&&['pago','paid','approved','completed'].includes(String(o.payment_status).toLowerCase()));
 const revenue=paid.reduce((s,o)=>s+Number(o.total||0),0);let missing=0;
 const cost=paid.reduce((s,o)=>s+(o.items||[]).reduce((v:number,i:any)=>{if(i.cost_price==null)missing++;return v+Number(i.cost_price||0)*Number(i.qty||0);},0),0);
 const operating=entries.filter(e=>e.kind==='operating').reduce((s,e)=>s+Number(e.amount),0);const fixed=entries.filter(e=>e.kind==='fixed').reduce((s,e)=>s+Number(e.amount),0);
 return {revenue,cost,operating,fixed,gross:revenue-cost,net:revenue-cost-operating-fixed,missing,margin:revenue?(revenue-cost-operating-fixed)/revenue*100:0};
}
export function csvCell(v:unknown){const s=String(v??'');return '"'+(/^[=+@\-\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')+'"';}
