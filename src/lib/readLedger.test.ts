import {it,expect} from 'vitest';
import {readLedger} from './readLedger';
it('lê todos os pedidos além da primeira página',async()=>{const rows=Array.from({length:1201},(_,id)=>({id}));const result=await readLedger(()=>({range:async(a:number,b:number)=>({data:rows.slice(a,b+1),error:null})}));expect(result.data).toHaveLength(1201);expect(result.data[1200].id).toBe(1200);});
it('não apresenta total parcial quando uma página falha',async()=>{const result=await readLedger(()=>({range:async(a:number)=>a===0?{data:Array(500).fill({id:1}),error:null}:{data:null,error:{message:'falha'}}}));expect(result.data).toEqual([]);expect(result.error.message).toBe('falha');});
