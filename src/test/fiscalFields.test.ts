import { describe,it,expect } from 'vitest';
import { validateProductFiscal,validateOrderFiscal,validSefazUrl } from '../../supabase/functions/_shared/fiscalFields';
describe('campos fiscais',()=>{
 it('NCM exige oito dígitos',()=>{expect(validateProductFiscal({ncm:'61091000'})).toBeNull();expect(validateProductFiscal({ncm:'6109100'})).not.toBeNull();});
 it('CFOP valida quatro dígitos',()=>{expect(validateProductFiscal({cfop:'5102'})).toBeNull();expect(validateProductFiscal({cfop:'510'})).not.toBeNull();});
 it('CSOSN reconhece o código 102',()=>{expect(validateProductFiscal({csosn:'102'})).toBeNull();expect(validateProductFiscal({csosn:'999'})).not.toBeNull();});
 it('chave fiscal exige 44 dígitos',()=>{expect(validateOrderFiscal({fiscal_access_key:'1'.repeat(44)})).toBeNull();expect(validateOrderFiscal({fiscal_access_key:'1'.repeat(43)})).not.toBeNull();});
 it('QR da Fazenda rejeita destinos não oficiais e credenciais',()=>{expect(validSefazUrl('https://www.fazenda.sp.gov.br/nfce/consulta')).toBe(true);expect(validSefazUrl('https://fazenda.sp.gov.br.attacker.test/')).toBe(false);expect(validSefazUrl('https://user:pass@fazenda.sp.gov.br/')).toBe(false);expect(validSefazUrl('http://www.fazenda.sp.gov.br/')).toBe(false);});
});