import { Instagram, Facebook, Youtube, Linkedin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { storeSocialLinks } from '@/lib/storeMerchandising';
const icons = { instagram: Instagram, facebook: Facebook, youtube: Youtube, linkedin: Linkedin };
export function StoreSocialLinks({ config, preview = false }: { config: any; preview?: boolean }) {
  if (config.show_social_links === false) return null;
  return <div className="flex flex-wrap gap-2">{storeSocialLinks(config).map(s => { const Icon = icons[s.key as keyof typeof icons]; return <Button key={s.key} variant="ghost" size="icon" asChild><a href={s.url} aria-label={s.label} title={s.label} target="_blank" rel="noopener noreferrer" onClick={preview ? e => e.preventDefault() : undefined}><Icon className="h-5 w-5" /></a></Button>; })}</div>;
}
export function StoreFloatingContacts({ store, preview = false, hasCart = false }: { store: any; preview?: boolean; hasCart?: boolean }) {
  const c = store.storefront_config || {}, instagram = storeSocialLinks(c).find(s => s.key === 'instagram');
  const phone = String(store.whatsapp || '').replace(/\D/g, '');
  if (c.show_floating_contacts === false || hasCart || (!instagram && phone.length < 10)) return null;
  return <aside aria-label="Contato com a loja" className="fixed bottom-0 inset-x-0 md:inset-x-auto md:right-4 md:bottom-6 z-20 flex justify-end md:flex-col gap-2 px-4 py-2 md:p-0 bg-background md:bg-transparent border-t md:border-0 border-border">{instagram && <Button variant="outline" size="icon" className="store-instagram-contact h-11 w-11 rounded-full" asChild><a href={instagram.url} title="Instagram da loja" aria-label="Instagram da loja" target="_blank" rel="noopener noreferrer" onClick={preview ? e => e.preventDefault() : undefined}><Instagram className="h-5 w-5" /></a></Button>}{phone.length >= 10 && <Button className="store-whatsapp-button h-11 w-11 rounded-full" size="icon" asChild><a href={`https://wa.me/${phone}`} title="WhatsApp da loja" aria-label="WhatsApp da loja" target="_blank" rel="noopener noreferrer" onClick={preview ? e => e.preventDefault() : undefined}><MessageCircle className="h-5 w-5" /></a></Button>}</aside>;
}