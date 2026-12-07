import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LockKeyhole } from 'lucide-react';
import { PAYMENT_METHODS, POLICY_FIELDS, showStoreName } from '@/lib/storeContent';
import { storeThemeStyle } from '@/lib/storeAppearance';
import StorePaymentMarks from './StorePaymentMarks';
import StoreNewsletter from './StoreNewsletter';
import { StoreSocialLinks } from './StoreSocialLinks';

export default function StorefrontFooter({store,onTrack,preview=false}:{store:any;onTrack:()=>void;preview?:boolean}) {
  const c=store.storefront_config||{};
  const [policy,setPolicy]=useState<{title:string;text:string}|null>(null);
  const appearance=storeThemeStyle(store);
  if(c.show_footer===false)return null;
  const methods=Array.isArray(c.payment_methods)?c.payment_methods.filter((m:string)=>PAYMENT_METHODS.includes(m as typeof PAYMENT_METHODS[number])):store.infinitepay_enabled?['Pix','Visa','Mastercard']:[];
  return <><StoreNewsletter store={store} preview={preview}/><footer className="store-footer border-t border-border mt-8">
    <div className="max-w-7xl mx-auto px-4 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-sm break-words">
      {c.footer_institutional!==false && <section className="space-y-3 min-w-0">
        {c.footer_logo!==false&&store.logo_url&&<img src={store.logo_url} alt={store.store_name} className="w-40 h-24 object-contain object-left" />}
        {showStoreName(store)&&<h2 className="font-bold text-lg">{store.store_name}</h2>}
        <p className="whitespace-pre-line leading-relaxed">{c.about||store.welcome_text}</p>
        <StoreSocialLinks config={c} preview={preview}/>
        {c.legal_name&&<p>{c.legal_name}</p>}{c.tax_id&&<p>CNPJ / CPF: {c.tax_id}</p>}{c.address&&<p className="whitespace-pre-line">{c.address}</p>}
      </section>}
      {c.footer_contact!==false&&<section className="space-y-3 min-w-0"><h3 className="font-semibold">{c.contact_title||'Atendimento'}</h3>
        {store.opening_hours&&<p>{store.opening_hours}</p>}
        {c.phone&&<p>{c.phone}</p>}{c.contact_email&&<p>{c.contact_email}</p>}
        {store.whatsapp&&<Button variant="link" asChild className="p-0 h-auto text-inherit whitespace-normal"><a href={`https://wa.me/${String(store.whatsapp).replace(/\D/g,'')}`} target="_blank" rel="noreferrer" onClick={preview?e=>e.preventDefault():undefined}>Falar no WhatsApp</a></Button>}
      </section>}
      {c.footer_policies!==false&&<section className="space-y-3 min-w-0"><h3 className="font-semibold">{c.policies_title||'Ajuda e informações'}</h3>
        {POLICY_FIELDS.map(([key,title])=>c[key]&&<div key={key}><Button variant="link" className="p-0 h-auto text-inherit whitespace-normal text-left" onClick={()=>setPolicy({title,text:c[key]})}>{title}</Button></div>)}
        {c.policies&&<p className="whitespace-pre-line">{c.policies}</p>}
        {c.footer_tracking!==false&&<Button variant="link" className="p-0 h-auto text-inherit" onClick={onTrack}>Acompanhar pedido</Button>}
      </section>}
      {c.footer_payment!==false&&<section className="space-y-3 min-w-0"><h3 className="font-semibold">{c.payment_title||'Formas de pagamento'}</h3>
        <StorePaymentMarks methods={methods}/>
        {c.show_secure_connection===true&&<p className="flex items-center gap-2 text-xs"><LockKeyhole className="h-4 w-4 shrink-0" />Conexão criptografada HTTPS</p>}
      </section>}
    </div>
    {c.show_copyright!==false&&<div className="border-t border-border px-4 py-5 text-xs text-center">{c.copyright||`© ${new Date().getFullYear()} ${store.store_name}. Todos os direitos reservados.`}</div>}
    <Dialog open={!!policy} onOpenChange={v=>{if(!v)setPolicy(null);}}><DialogContent className={`max-w-2xl ${appearance.className}`} style={appearance.style as React.CSSProperties}><DialogHeader><DialogTitle>{policy?.title}</DialogTitle></DialogHeader><div className="whitespace-pre-line break-words text-sm max-h-[65vh] overflow-y-auto">{policy?.text}</div></DialogContent></Dialog>
  </footer></>;
}