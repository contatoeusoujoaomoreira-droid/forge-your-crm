/** Pages the owner's ledger without silently truncating financial or RFM totals. */
export async function readLedger(factory:()=>any):Promise<{data:any[];error:any}> {
 const data:any[]=[];const size=500;
 for(let offset=0;;offset+=size){const page=await factory().range(offset,offset+size-1);if(page.error)return {data:[],error:page.error};const rows=page.data||[];data.push(...rows);if(rows.length<size)return {data,error:null};}
}
