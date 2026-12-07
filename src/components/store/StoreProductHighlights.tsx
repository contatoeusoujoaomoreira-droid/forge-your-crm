import { useEffect, useState } from 'react';
import { Clock, PackageCheck } from 'lucide-react';
import { productOffer, productInstallment } from '@/lib/storeMerchandising';
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export function ProductBadges({ product, config }: { product: any; config?: any }) {
  const offer = productOffer(product);
  if (config?.show_product_badges === false) return null;
  return <div className="flex flex-wrap gap-1.5">{product.metadata?.is_new && <span className="store-product-badge">Novidade</span>}{product.metadata?.is_featured && <span className="store-product-badge">Destaque</span>}{offer && <span className="store-product-badge">−{offer.percent}%</span>}</div>;
}
export function ProductPrice({ product, config, large = false, paymentsEnabled = false }: { product: any; config?: any; large?: boolean; paymentsEnabled?: boolean }) {
  const offer = productOffer(product), parts = paymentsEnabled && config?.show_installments !== false ? productInstallment(product) : null;
  return <div className="space-y-0.5">{offer && <p className="text-xs text-muted-foreground line-through">{brl(offer.reference)}</p>}<p className={`${large ? 'text-3xl' : 'text-xl'} font-bold text-primary break-words`}>{brl(Number(product.price || 0))}<span className="text-xs font-normal text-muted-foreground"> /{product.unit || 'un'}</span></p>{parts && <p className="text-xs text-muted-foreground">ou <strong>{parts.count}x de {brl(parts.value)}</strong> {parts.interest ? 'com juros' : 'sem juros'}</p>}</div>;
}
export function ProductOfferStatus({ product, config }: { product: any; config?: any }) {
  const [now, setNow] = useState(Date.now());
  const offer = productOffer(product, now);
  useEffect(() => { if (!offer?.end) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [offer?.end]);
  if (config?.show_offer_stock === false) return null;
  const seconds = offer?.end ? Math.max(0, Math.floor((offer.end - now) / 1000)) : 0;
  return <div className="space-y-2 text-sm">{offer?.end && <div className="store-offer-strip flex flex-wrap items-center gap-2 p-3 rounded-md"><Clock className="h-4 w-4" /><span>Oferta termina em <strong>{Math.floor(seconds / 86400)}d {Math.floor(seconds / 3600) % 24}h {Math.floor(seconds / 60) % 60}min {seconds % 60}s</strong></span></div>}<p className="flex items-center gap-2 text-muted-foreground"><PackageCheck className="h-4 w-4 shrink-0" />{Number(product.stock_qty) > 0 ? `${product.stock_qty} unidades disponíveis` : 'Produto esgotado'}</p></div>;
}