type Signer = { party_role: string; name: string; cpf?: string | null; status: string; signed_at?: string | null; signature_image?: string | null; ip_address?: string | null; content_hash?: string | null; signature_kind?: string | null };
type Doc = { number: string; title: string; doc_type: string; content: string; client_name?: string | null; client_company?: string | null; created_at: string; signed_at?: string | null; content_hash?: string | null; branding?: any };

const clean = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/[⚠️]/g, '!').replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF–—“”‘’•]/g, '');

/** Gera o PDF do documento com páginas de assinaturas e relatório de evidências. */
export function renderDocumentPdf(Pdf: any, doc: Doc, signers: Signer[] = []) {
  const pdf = new Pdf({ unit: 'mm', format: 'a4' });
  const W = 210, M = 18, maxW = W - M * 2; let y = 20;
  const color = doc.branding?.color || '#572296';
  const header = () => { pdf.setFillColor(color); pdf.rect(0, 0, W, 6, 'F'); pdf.setFontSize(8); pdf.setTextColor(120); pdf.text(`${doc.number} • ${doc.branding?.company || ''}`, M, 12); pdf.setTextColor(20); };
  const need = (h: number) => { if (y + h > 280) { pdf.addPage(); header(); y = 20; } };
  header();
  pdf.setFont('helvetica', 'bold'); pdf.setFontSize(16); pdf.text(clean(doc.title || doc.number), M, y); y += 8;
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.text(`Emitido em ${new Date(doc.created_at).toLocaleDateString('pt-BR')}${doc.client_company || doc.client_name ? ' • ' + (doc.client_company || doc.client_name) : ''}`, M, y); y += 8;
  for (const raw of doc.content.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) { y += 3; continue; }
    let size = 10, bold = false, text = line;
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { size = h[1].length === 1 ? 14 : h[1].length === 2 ? 12.5 : 11; bold = true; text = h[2]; y += 2; }
    else if (/^\s*[-*]\s+/.test(line)) text = '• ' + line.replace(/^\s*[-*]\s+/, '');
    else if (/^\*\*.+\*\*$/.test(line.trim())) bold = true;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal'); pdf.setFontSize(size);
    const parts = pdf.splitTextToSize(clean(text), maxW);
    for (const p of parts) { need(size * 0.5); pdf.text(p, M, y); y += size * 0.45; }
    y += 1;
  }
  if (signers.length) {
    pdf.addPage(); header(); y = 22;
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.text('Assinaturas', M, y); y += 8;
    for (const s of signers) {
      need(44);
      pdf.setDrawColor(200); pdf.roundedRect(M, y, maxW, 40, 2, 2);
      if (s.signature_image) { try { pdf.addImage(s.signature_image, 'PNG', M + 4, y + 3, 60, 22); } catch { /* imagem inválida */ } }
      if (s.signature_kind?.startsWith('certificate_a1')) { pdf.setFontSize(9); pdf.text('Certificado digital A1', M + 4, y + 16); }
      pdf.line(M + 4, y + 27, M + 70, y + 27);
      pdf.setFontSize(9); pdf.setFont('helvetica', 'bold'); pdf.text(`${s.name} — ${s.party_role.toUpperCase()}`, M + 4, y + 32);
      pdf.setFont('helvetica', 'normal');
      pdf.text(s.status === 'signed' ? `Assinado em ${new Date(s.signed_at || doc.created_at).toLocaleString('pt-BR')}` : 'Assinatura pendente', M + 4, y + 37);
      pdf.text([`CPF: ${s.cpf || '—'}`, `IP: ${s.ip_address || 'não disponível'}`, `Versão: ${(s.content_hash || '—').slice(0, 16)}`], M + 80, y + 10);
      y += 46;
    }
    need(30); pdf.setFontSize(8); pdf.setTextColor(90);
    const note = pdf.splitTextToSize(`Relatório de evidências: cada assinatura acima foi registrada eletronicamente com data, hora, IP informado pela conexão e o código (hash SHA-256) da versão exata do conteúdo assinado${doc.content_hash ? ` (${doc.content_hash})` : ''}. ${signers.some(s => s.signature_kind?.startsWith("certificate_a1")) ? `${signers.some(s => s.signature_kind === "certificate_a1") ? "A parte contratada autorizou o certificado A1. " : ""}${signers.some(s => s.signature_kind === "certificate_a1_client") ? "O contratante assinou com o próprio certificado A1. " : ""} A assinatura criptográfica está incorporada ao PDF final; não há carimbo do tempo nem verificação automática de revogação/cadeia ICP-Brasil. As assinaturas desenhadas ou digitadas são eletrônicas simples.` : "Assinatura eletrônica simples; não se trata de certificado digital ICP-Brasil."}`, maxW);
    pdf.text(note, M, y);
  }
  return pdf;
}

