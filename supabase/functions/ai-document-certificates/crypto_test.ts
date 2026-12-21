import forge from 'npm:node-forge@1.3.1';
import { Buffer } from 'node:buffer';
import { jsPDF } from 'npm:jspdf@4.2.1';
import { inspectPfx, encryptCredential, decryptCredential, signFinalPdf } from './crypto.ts';
function assert(value: unknown, message: string) { if (!value) throw new Error(message); }
function fixture(expired = false, password: string | null = 'somente-teste') {
  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate(); cert.publicKey = keys.publicKey; cert.serialNumber = '01';
  cert.validity.notBefore = new Date('2025-01-01'); cert.validity.notAfter = new Date(expired ? '2025-02-01' : '2099-01-01');
  cert.setSubject([{ name: 'commonName', value: 'TESTE TECNICO - NAO ICP BRASIL' }]); cert.setIssuer(cert.subject.attributes);
  cert.setExtensions([{ name: 'keyUsage', digitalSignature: true, nonRepudiation: true }]); cert.sign(keys.privateKey, forge.md.sha256.create());
  const asn = forge.pkcs12.toPkcs12Asn1(keys.privateKey, [cert], password, { algorithm: '3des' });
  return { pfx: Buffer.from(forge.asn1.toDer(asn).getBytes(), 'binary').toString('base64'), password: password || '' };
}
const valid = fixture();
Deno.test('A1 accepts PFX with matching private key and rejects wrong password', () => {
  assert(inspectPfx(valid.pfx, valid.password).holder_name === 'TESTE TECNICO - NAO ICP BRASIL', 'holder missing');
  let rejected = false; try { inspectPfx(valid.pfx, 'incorreta'); } catch { rejected = true; }
  assert(rejected, 'wrong password accepted');
});
Deno.test('A1 rejects expired certificate', () => {
  const expired = fixture(true); let rejected = false;
  try { inspectPfx(expired.pfx, expired.password); } catch { rejected = true; }
  assert(rejected, 'expired certificate accepted');
});
Deno.test('A1 credentials are encrypted and bound to tenant and certificate', async () => {
  const sealed = await encryptCredential(valid, 'test-key-only', 'tenant-a:cert-a');
  assert(!sealed.includes(valid.password), 'plaintext password leaked');
  assert((await decryptCredential(sealed, 'test-key-only', 'tenant-a:cert-a')).pfx === valid.pfx, 'roundtrip failed');
  let rejected = false; try { await decryptCredential(sealed, 'test-key-only', 'tenant-b:cert-a'); } catch { rejected = true; }
  assert(rejected, 'cross tenant decrypt succeeded');
});
Deno.test('A1 embeds a verifiable CMS signature covering the final PDF', async () => {
  const doc = new jsPDF(); doc.text('Contrato com as duas assinaturas', 10, 20);
  const signed = await signFinalPdf(new Uint8Array(doc.output('arraybuffer')), valid, 'Empresa teste');
  const text = signed.toString('binary');
  const ranges = /\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/.exec(text);
  assert(ranges, 'ByteRange missing'); if (!ranges) return;
  const [a,b,c,d] = ranges.slice(1).map(Number);
  assert(a === 0 && c + d === signed.length, 'PDF not fully covered');
  const hex = /\/Contents\s*<([0-9a-fA-F]+)>/.exec(text)?.[1]; assert(hex, 'CMS missing'); if (!hex) return;
  const cms = forge.asn1.fromDer(Buffer.from(hex, 'hex').toString('binary'), { strict: false, parseAllBytes: false });
  const p7 = forge.pkcs7.messageFromAsn1(cms);
  const bytes = Buffer.concat([signed.subarray(a,a+b), signed.subarray(c,c+d)]);
  const md = forge.md.sha256.create(); md.update(bytes.toString('binary'));
  const info = p7.rawCapture;
  const attrs = info.authenticatedAttributes;
  const digestAttr = attrs.find((v: any) => forge.asn1.derToOid(v.value[0].value) === forge.pki.oids.messageDigest);
  assert(digestAttr.value[1].value[0].value === md.digest().getBytes(), 'CMS content digest mismatch');
  const attrsDer = forge.asn1.toDer(forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.SET, true, attrs)).getBytes();
  const attrsMd = forge.md.sha256.create(); attrsMd.update(attrsDer);
  assert(p7.certificates[0].publicKey.verify(attrsMd.digest().getBytes(), info.signature), 'CMS RSA signature invalid');
});
Deno.test('A1 chain keeps company signature valid after client signature', async () => {
  const { signPdfChain } = await import('./crypto.ts');
  const client = fixture();
  const doc = new jsPDF(); doc.text('Contrato com duas assinaturas A1', 10, 20);
  const signed = await signPdfChain(new Uint8Array(doc.output('arraybuffer')), [{ credential: valid, holder: 'Empresa', reason: 'a' }, { credential: client, holder: 'Cliente', reason: 'b' }]);
  const text = signed.toString('binary');
  const all = [...text.matchAll(/\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g)];
  assert(all.length === 2, `expected 2 signatures, got ${all.length}`);
  for (const m of all) {
    const [a, b, c, d] = m.slice(1).map(Number);
    const hex = text.slice(a + b + 1, c - 1);
    const p7 = forge.pkcs7.messageFromAsn1(forge.asn1.fromDer(Buffer.from(hex, 'hex').toString('binary'), { strict: false, parseAllBytes: false }));
    const md = forge.md.sha256.create(); md.update(Buffer.concat([signed.subarray(a, a + b), signed.subarray(c, c + d)]).toString('binary'));
    const attr = p7.rawCapture.authenticatedAttributes.find((v: any) => forge.asn1.derToOid(v.value[0].value) === forge.pki.oids.messageDigest);
    assert(attr.value[1].value[0].value === md.digest().getBytes(), 'signature digest mismatch');
  }
  const [, , c, d] = all[1].slice(1).map(Number);
  assert(c + d === signed.length, 'last signature must cover whole file');
});
Deno.test('A1 accepts passwordless PFX and guides when password is missing', async () => {
  const emptyPass = fixture(false, '');
  assert(inspectPfx(emptyPass.pfx, '').holder_name === 'TESTE TECNICO - NAO ICP BRASIL', 'empty-password pfx failed');
  const doc = new jsPDF(); doc.text('Contrato sem senha no PFX', 10, 20);
  const signed = await signFinalPdf(new Uint8Array(doc.output('arraybuffer')), emptyPass, 'Cliente sem senha');
  assert(signed.toString('binary').includes('/ByteRange'), 'ByteRange missing for passwordless PFX');
  let msg = '';
  try { inspectPfx(valid.pfx, ''); } catch (e: any) { msg = e.message; }
  assert(msg.includes('possui senha'), `expected password guidance, got: ${msg}`);
});
Deno.test('A1 wrong password is reported as wrong password, not as a format problem', () => {
  let msg = '';
  try { inspectPfx(valid.pfx, 'incorreta'); } catch (e: any) { msg = e.message; }
  assert(/Senha do certificado incorreta/.test(msg), `expected wrong-password message, got: ${msg}`);
});
