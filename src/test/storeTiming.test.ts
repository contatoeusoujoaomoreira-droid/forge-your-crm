import {expect,it} from 'vitest';
import {recoveryDueAt,nextCommercialWindow} from '../../supabase/functions/_shared/storeTiming';
it('marca a recuperação cinco minutos após a última alteração',()=>expect(recoveryDueAt('2026-12-03T12:00:00Z',{})).toBe('2026-12-03T12:05:00.000Z'));
it('nova alteração substitui o prazo anterior do carrinho',()=>expect(recoveryDueAt('2026-12-03T12:04:00Z',{})).toBe('2026-12-03T12:09:00.000Z'));
it('calcula o próximo horário permitido sem consultar o banco',()=>expect(nextCommercialWindow({start_hour:9,end_hour:18,weekdays:[1,2,3,4,5]},new Date('2026-12-04T22:00:00Z'))).toBe('2026-12-07T12:00:00.000Z'));
it('nenhum dia de envio não cria uma repetição infinita',()=>expect(nextCommercialWindow({weekdays:[]},new Date('2026-12-03T12:00:00Z'))).toBe(null));