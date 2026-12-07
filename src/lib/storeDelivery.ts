export function deliveryNotes(notes: string, needsAddress: boolean, date: string, time: string): string {
  const preference = needsAddress && (date || time)
    ? `Entrega preferida: ${date ? date.split('-').reverse().join('/') : ''}${date && time ? ' às ' : ''}${time} (a confirmar pela loja).`
    : '';
  return [preference, notes.trim().slice(0, 350)].filter(Boolean).join('\n');
}