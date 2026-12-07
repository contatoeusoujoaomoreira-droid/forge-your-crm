export type ProductFiscal = { ncm?: string | null; cfop?: string | null; csosn?: string | null; cst?: string | null; fiscal_origin?: string | null };
export type OrderFiscal = { fiscal_access_key?: string | null; fiscal_qr_url?: string | null; fiscal_number?: string | null; fiscal_series?: string | null; fiscal_protocol?: string | null; fiscal_issued_at?: string | null };
export function validateProductFiscal(value: ProductFiscal): string | null {
  if (value.ncm && !/^\d{8}$/.test(value.ncm)) return 'NCM deve ter 8 dígitos.';
  if (value.cfop && !/^[123567]\d{3}$/.test(value.cfop)) return 'CFOP deve ter 4 dígitos e iniciar por 1, 2, 3, 5, 6 ou 7.';
  if (value.csosn && !['101','102','103','201','202','203','300','400','500','900'].includes(value.csosn)) return 'CSOSN inválido.';
  if (value.cst && !/^\d{2}$/.test(value.cst)) return 'CST deve ter 2 dígitos.';
  if (value.fiscal_origin && !/^[0-8]$/.test(value.fiscal_origin)) return 'Origem deve estar entre 0 e 8.';
  return null;
}
export function validSefazUrl(value: string): boolean {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && url.hostname.endsWith('.gov.br'); } catch { return false; }
}
export function validateOrderFiscal(value: OrderFiscal): string | null {
  if (value.fiscal_access_key && !/^\d{44}$/.test(value.fiscal_access_key)) return 'Chave de acesso deve ter 44 dígitos.';
  if (value.fiscal_qr_url && !validSefazUrl(value.fiscal_qr_url)) return 'Informe o endereço HTTPS oficial da Fazenda, terminado em .gov.br.';
  if (value.fiscal_number && !/^\d{1,9}$/.test(value.fiscal_number)) return 'Número fiscal deve ter até 9 dígitos.';
  if (value.fiscal_series && !/^\d{1,3}$/.test(value.fiscal_series)) return 'Série fiscal deve ter até 3 dígitos.';
  if (value.fiscal_protocol && !/^\d{15}$/.test(value.fiscal_protocol)) return 'Protocolo deve ter 15 dígitos.';
  return null;
}