import {describe,it,expect} from 'vitest';
import {auditLoss,auditReasonRequired,type AuditLine} from '@/lib/stockAudit';
import {salesSummary} from '@/lib/salesReports';
import {orderStage} from '@/lib/operations';
describe('estoque e operação universal',()=>{
 const line:AuditLine={product:{id:'a',name:'Camiseta',stock_qty:10,cost_price:12},expected:10,counted:9};
 it('auditoria registra uma unidade perdida ao custo de R$12',()=>{expect(auditLoss([line])).toBe(12);expect(auditLoss([{...line,counted:11}])).toBe(0);});
 it('divergência exige motivo; contagem igual não exige',()=>{expect(auditReasonRequired([line])).toBe(true);expect(auditReasonRequired([{...line,counted:10}])).toBe(false);});
 it('separa pedidos prontos, em rota e cancelados',()=>{expect(orderStage('separado')).toBe('dispatch');expect(orderStage('em transporte')).toBe('route');expect(orderStage('cancelado')).toBe('cancelled');});
 it('relatório considera vendas pagas e exclui canceladas',()=>{const orders=[{total:100,payment_status:'pago',channel:'loja',payment_method:'pix',items:[]},{total:50,payment_status:'pending',items:[]},{total:20,payment_status:'pago',status:'cancelado',items:[]}];expect(salesSummary(orders).revenue).toBe(100);expect(salesSummary(orders).ticket).toBe(100);expect(salesSummary(orders).cancelled).toBe(1);});
});