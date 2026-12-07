import { Banknote, ScanLine } from 'lucide-react';
import visa from '@/assets/payments/visa-flat.svg.asset.json';
import mastercard from '@/assets/payments/mastercard-flat.svg.asset.json';
import pix from '@/assets/payments/pix.svg.asset.json';
import amex from '@/assets/payments/amex-flat.svg.asset.json';
import elo from '@/assets/payments/elo-flat.svg.asset.json';
import hipercard from '@/assets/payments/hipercard-flat.svg.asset.json';
const marks: Record<string, { url: string }> = { Visa: visa, Mastercard: mastercard, Pix: pix, Amex: amex, Elo: elo, Hipercard: hipercard };
export default function StorePaymentMarks({ methods }: { methods: string[] }) {
  return <div className="flex flex-wrap gap-2">{methods.map(m => <span key={m} className={`store-payment-mark store-payment-${m.toLowerCase()} inline-flex items-center justify-center gap-1.5 border border-border rounded-md h-10 min-w-16 px-3`} title={m}>{marks[m] ? <img src={marks[m].url} alt={m} className="w-12 h-7 object-contain" loading="lazy" /> : <>{m === 'Boleto' ? <ScanLine className="h-4 w-4" /> : m === 'Dinheiro' ? <Banknote className="h-4 w-4" /> : null}<span className="text-xs font-bold">{m}</span></>}</span>)}</div>;
}