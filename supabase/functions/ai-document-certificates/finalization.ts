import { CertificateError } from './crypto.ts';
export function assertFinalSignatures(status: string, signers: { status: string; content_hash: string | null }[], hash: string) {
  if (status !== 'signed' || signers.length === 0 || signers.some(s => s.status !== 'signed')) throw new CertificateError('Aguarde a assinatura de todas as partes para baixar o PDF final.');
  if (signers.some(s => s.content_hash !== hash)) throw new CertificateError('As assinaturas não correspondem à mesma versão do contrato.');
}
