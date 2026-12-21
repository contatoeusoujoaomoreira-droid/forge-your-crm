import forge from 'npm:node-forge@1.3.1';
import { Buffer } from 'node:buffer';
import { SignPdf } from 'npm:@signpdf/signpdf@3.3.0';
import { P12Signer } from 'npm:@signpdf/signer-p12@3.3.0';
import { pdflibAddPlaceholder } from 'npm:@signpdf/placeholder-pdf-lib@3.3.0';
import { plainAddPlaceholder } from 'npm:@signpdf/placeholder-plain@3.3.0';
import { PDFDocument } from 'npm:pdf-lib@1.17.1';

export class CertificateError extends Error {}
export const hashBytes = async (bytes: Uint8Array) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new Uint8Array(bytes).buffer))).map(x => x.toString(16).padStart(2, '0')).join('');
export const hashText = (text: string) => hashBytes(new TextEncoder().encode(text));

export function inspectPfx(base64: string, password = '', now = new Date()) {
  const pass = password || '';
  let asn1: any;
  try {
    const bytes = Buffer.from(base64, 'base64');
    if (!bytes.length || bytes.length > 1_000_000) throw new CertificateError('Use um arquivo .pfx de até 1 MB.');
    asn1 = forge.asn1.fromDer(bytes.toString('binary'));
  } catch (e) {
    if (e instanceof CertificateError) throw e;
    throw new CertificateError('O arquivo selecionado não é um certificado .pfx ou .p12 válido.');
  }
  let p12: any;
  try {
    p12 = forge.pkcs12.pkcs12FromAsn1(asn1, false, pass);
  } catch (e) {
    if (!pass) {
      try { p12 = forge.pkcs12.pkcs12FromAsn1(asn1, false); } catch {
        throw new CertificateError('Este certificado possui senha. Digite a senha do certificado para assinar.');
      }
    } else {
      // O motivo real (nunca a senha) fica no log para diferenciar senha errada de formato não suportado.
      const reason = String((e as Error)?.message || e);
      console.error('pfx open failed:', reason);
      if (/invalid password|mac could not be verified/i.test(reason)) throw new CertificateError('Senha do certificado incorreta ou arquivo inválido. Confira e tente novamente.');
      throw new CertificateError('Não foi possível abrir este certificado com a senha informada. Confira a senha; se estiver correta, o arquivo está em um formato não compatível: exporte-o novamente ou use "Assinar na tela".');
    }
  }
  try {
    const bags = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || [];
    const plain = p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [];
    const key = [...bags, ...plain].find((b: any) => b.key)?.key;
    const certs = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || [];
    const cert = certs.find((b: any) => b.cert?.publicKey?.n && key?.n && b.cert.publicKey.n.equals(key.n))?.cert;
    if (!key || !cert || !key.n || key.n.bitLength() < 2048) throw new CertificateError('O arquivo deve conter certificado e chave privada RSA de pelo menos 2048 bits.');
    if (now < cert.validity.notBefore || now >= cert.validity.notAfter) throw new CertificateError('O certificado está vencido ou ainda não é válido.');
    const usage = cert.getExtension('keyUsage');
    if (usage && !usage.digitalSignature && !usage.nonRepudiation) throw new CertificateError('O certificado não permite assinatura digital.');
    return { holder_name: String(cert.subject.getField('CN')?.value || 'Titular do certificado'), issuer: String(cert.issuer.getField('CN')?.value || 'Emissor não identificado'), valid_from: cert.validity.notBefore.toISOString(), valid_until: cert.validity.notAfter.toISOString() };
  } catch (e) {
    if (e instanceof CertificateError) throw e;
    console.error('pfx read failed:', String((e as Error)?.message || e));
    throw new CertificateError(pass ? 'Senha do certificado incorreta ou arquivo inválido. Confira e tente novamente.' : 'Este certificado possui senha. Digite a senha do certificado para assinar.');
  }
}
async function encryptionKey(secret: string) {
  if (!secret) throw new CertificateError('A proteção dos certificados não está configurada.');
  return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret)), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
export async function encryptCredential(payload: { pfx: string; password: string }, secret: string, context: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(context) }, await encryptionKey(secret), new TextEncoder().encode(JSON.stringify(payload)));
  return `${Buffer.from(iv).toString('base64')}.${Buffer.from(sealed).toString('base64')}`;
}
export async function decryptCredential(value: string, secret: string, context: string) {
  try {
    const [iv, ciphertext] = value.split('.');
    const bytes = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: Buffer.from(iv, 'base64'), additionalData: new TextEncoder().encode(context) }, await encryptionKey(secret), Buffer.from(ciphertext, 'base64'));
    return JSON.parse(new TextDecoder().decode(bytes)) as { pfx: string; password: string };
  } catch { throw new CertificateError('Não foi possível abrir o certificado protegido. Cadastre-o novamente.'); }
}
export async function signFinalPdf(pdfBytes: Uint8Array, credential: { pfx: string; password: string }, holder: string) {
  const pass = credential.password || '';
  inspectPfx(credential.pfx, pass);
  const pdf = await PDFDocument.load(pdfBytes);
  pdflibAddPlaceholder({ pdfDoc: pdf, reason: 'Assinatura empresarial autorizada do contrato e suas evidências', contactInfo: '', name: holder, location: 'Brasil', signatureLength: 32768, subFilter: 'adbe.pkcs7.detached' });
  const bytes = await pdf.save({ useObjectStreams: false });
  return new SignPdf().sign(Buffer.from(bytes), new P12Signer(Buffer.from(credential.pfx, 'base64'), { passphrase: pass }));
}

/** Aplica várias assinaturas A1 em sequência: a primeira reescreve o PDF, as seguintes são incrementais e preservam as anteriores. */
export async function signPdfChain(pdfBytes: Uint8Array, chain: { credential: { pfx: string; password: string }; holder: string; reason: string }[]) {
  if (!chain.length) return Buffer.from(pdfBytes);
  let out = await signFinalPdf(pdfBytes, chain[0].credential, chain[0].holder);
  for (const item of chain.slice(1)) {
    const pass = item.credential.password || '';
    inspectPfx(item.credential.pfx, pass);
    const withPlaceholder = plainAddPlaceholder({ pdfBuffer: Buffer.from(out), reason: item.reason, contactInfo: '', name: item.holder, location: 'Brasil', signatureLength: 32768, subFilter: 'adbe.pkcs7.detached' } as any);
    out = await new SignPdf().sign(withPlaceholder, new P12Signer(Buffer.from(item.credential.pfx, 'base64'), { passphrase: pass }));
  }
  return out;
}
