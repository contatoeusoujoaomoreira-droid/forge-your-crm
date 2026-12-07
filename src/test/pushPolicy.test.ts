import {describe,it,expect} from 'vitest';
import {allowedPushEndpoint} from '../../supabase/functions/_shared/pushPolicy';
describe('destinos de push',()=>{
 it('aceita serviços oficiais Google, Mozilla e Apple',()=>{for(const host of ['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'])expect(allowedPushEndpoint(`https://${host}/subscription`)).toBe(true);});
 it('rejeita HTTP, redes locais e imitação de domínio',()=>{for(const value of ['http://fcm.googleapis.com/x','https://localhost/x','https://127.0.0.1/x','https://fcm.googleapis.com.evil.test/x','https://user:pass@fcm.googleapis.com/x'])expect(allowedPushEndpoint(value)).toBe(false);});
});