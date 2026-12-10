import { jsPDF } from 'jspdf';
import { renderDocumentPdf } from '../../supabase/functions/_shared/aidocs/pdf';
export const buildDocumentPdf = (doc: Parameters<typeof renderDocumentPdf>[1], signers: Parameters<typeof renderDocumentPdf>[2] = []) => renderDocumentPdf(jsPDF, doc, signers);

export function downloadDocumentPdf(doc: Parameters<typeof renderDocumentPdf>[1], signers: Parameters<typeof renderDocumentPdf>[2] = []) {
  const suffix = signers.some(s => s.status === 'signed') ? (signers.every(s => s.status === 'signed') ? '-assinado' : '-parcial') : '';
  buildDocumentPdf(doc, signers).save(`${doc.number}${suffix}.pdf`);
}
