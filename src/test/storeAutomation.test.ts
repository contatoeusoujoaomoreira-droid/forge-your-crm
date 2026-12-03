import {it,expect} from 'vitest';
// Pure rules mirror the server worker's eligibility, without making WhatsApp calls.
import {marketingPhone,isAbandoned,commercialWindow} from '../../supabase/functions/_shared/storeAutomation';
it('recuperação padrão começa aos 5 minutos, nunca antes',()=>{const at='2026-12-03T00:00:00Z';expect(isAbandoned(at,Date.parse(at)+5*60000-1)).toBe(false);expect(isAbandoned(at,Date.parse(at)+5*60000)).toBe(true);});
it('recuperação respeita o prazo personalizado',()=>{const at='2026-12-03T00:00:00Z';expect(isAbandoned(at,Date.parse(at)+5*60000,{recovery_minutes:12})).toBe(false);expect(isAbandoned(at,Date.parse(at)+12*60000,{recovery_minutes:12})).toBe(true);});
it('normaliza telefone brasileiro no contato autorizado',()=>expect(marketingPhone('+55 (11) 99999-8888')).toBe('11999998888'));
it('respeita início, fim e dias configurados no horário de Brasília',()=>{const c={start_hour:9,end_hour:18,weekdays:[4]};expect(commercialWindow(c,new Date('2026-12-03T12:00:00Z'))).toBe(true);expect(commercialWindow(c,new Date('2026-12-03T11:59:00Z'))).toBe(false);expect(commercialWindow(c,new Date('2026-12-03T21:00:00Z'))).toBe(false);expect(commercialWindow(c,new Date('2026-12-04T12:00:00Z'))).toBe(false);});
