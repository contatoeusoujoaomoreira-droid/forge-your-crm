import { assertFinalSignatures } from './finalization.ts';
function rejected(run: () => void) { try { run(); } catch { return; } throw new Error('Era necessário rejeitar.'); }
Deno.test('PDF final requires company and customer signatures, not just company authorization', () => {
  rejected(() => assertFinalSignatures('partially_signed', [{ status: 'signed', content_hash: 'versao-1' }, { status: 'pending', content_hash: null }], 'versao-1'));
  assertFinalSignatures('signed', [{ status: 'signed', content_hash: 'versao-1' }, { status: 'signed', content_hash: 'versao-1' }], 'versao-1');
});
Deno.test('PDF final rejects signatures on different versions', () => {
  rejected(() => assertFinalSignatures('signed', [{ status: 'signed', content_hash: 'versao-1' }, { status: 'signed', content_hash: 'versao-2' }], 'versao-1'));
});
