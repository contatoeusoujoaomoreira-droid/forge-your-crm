import { deliveryNotes } from "@/lib/storeDelivery";
import { Label } from "@/components/ui/label";
import { productWhatsAppUrl } from "@/lib/storeWhatsApp";
import StorefrontFooter from "@/components/store/StorefrontFooter";
import StoreHomeSections from "@/components/store/StoreHomeSections";
import StoreProductGallery from "@/components/store/StoreProductGallery";
import {productVariants,matchesAttributes,attributeOptions,togetherSelection} from '@/lib/productOptions';
import { quote, shippingOptions } from "../../supabase/functions/_shared/storePricing";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Minus, Plus, Search, ShoppingCart, Package, MessageCircle } from "lucide-react";
import StoreProductCard from "@/components/store/StoreProductCard";
import { storeCatalogClasses } from "@/lib/storeThemes";
import StorefrontHeader from "@/components/store/StorefrontHeader";
import OrderTracking from "@/components/store/OrderTracking";
import ThankYou from "@/components/store/ThankYou";
import { startStoreTracking, storeEvent, storeTrackingEnabled } from "@/lib/storeTracking";
import { storeThemeStyle } from "@/lib/storeAppearance";
import { unitPrice, cartTotal, buildOrderMessage, printReceipt, type CartLine } from "@/lib/store";

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function StorePublic({ domain }: { domain?: string } = {}) {
  const params = useParams();
  const [search, setSearch] = useSearchParams();
  const [viewItem, setViewItem] = useState<any>(null);
  const [tracking, setTracking] = useState(!!search.get("pedido"));
  const [trackingToken, setTrackingToken] = useState(search.get("pedido") || "");
  const [thanks, setThanks] = useState(search.get("obrigado") || "");
  const [brand, setBrand] = useState("");
  const [attributes,setAttributes]=useState<Record<string,string>>({});
  const [sort, setSort] = useState("name");
  const [autoPay, setAutoPay] = useState(false);
  const [slug, setSlug] = useState<string | undefined>(params.slug);
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [cart, setCart] = useState<Record<string, number>>(() => { try { return JSON.parse(localStorage.getItem(`cart_${slug}`) || "{}"); } catch { return {}; } });
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState(""); const [address, setAddress] = useState(""); const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [marketingConsent,setMarketingConsent]=useState(false);
  const [recoveryToken,setRecoveryToken]=useState('');
  const [done, setDone] = useState<any>(null);

  useEffect(() => {
    (async () => {
      let qs = supabase.from("store_settings").select("*").eq("is_published", true);
      qs = domain ? qs.ilike("custom_domain", domain.replace(/^www\./, "")) : qs.eq("slug", params.slug || "");
      const { data: s } = await qs.maybeSingle();
      if (s && s.slug !== slug) setSlug(s.slug);
      setStore(s);
      if (s) {
        const { data } = await supabase.from("products_services").select("id,name,description,category,unit,price,wholesale_price,wholesale_min_qty,stock_qty,images,item_type,delivery_type,brand,sku,metadata")
          .eq("user_id", s.user_id).eq("is_active", true).eq("show_in_catalog", true).eq("item_type","product").order("name");
        setProducts(data || []);
        const itemId = search.get("item") || search.get("pagar");
        const found = itemId ? (data || []).find((x: any) => x.id === itemId) : null;
        if (found) { setViewItem(found); if (search.get("pagar") && s.infinitepay_enabled) setAutoPay(true); }
        document.title = s.store_name;
      }
      setLoading(false);
    })();
  }, [params.slug, domain]);
  const trackCfg = store?.storefront_config?.tracking || {};
  useEffect(() => { if (!store) return; const stop = startStoreTracking(store.storefront_config?.tracking || {}); void storeEvent("page_view"); return stop; }, [store?.id]);
  useEffect(() => { if (viewItem) void storeEvent("view_item", { value: Number(viewItem.price || 0), items: [{ id: viewItem.id, price: viewItem.price }] }); }, [viewItem?.id]);
  useEffect(() => { if (!slug) return; localStorage.setItem(`cart_${slug}`, JSON.stringify(cart)); }, [cart, slug]);
  useEffect(()=>{if(!slug)return;let token=localStorage.getItem(`recovery_${slug}`);if(!token){token=crypto.randomUUID();localStorage.setItem(`recovery_${slug}`,token);}setRecoveryToken(token);},[slug]);
  useEffect(()=>{const token=search.get('recuperar');if(loading||!store||!token)return;supabase.functions.invoke('store-recovery',{body:{action:'restore',slug:store.slug,token}}).then(({data})=>{if(data?.items){setRecoveryToken(token);localStorage.setItem(`recovery_${store.slug}`,token);setCart(Object.fromEntries(data.items.map((i:any)=>[i.id,Math.min(i.qty,Number(products.find(p=>p.id===i.id)?.stock_qty||0))])));setOpen(true);search.delete('recuperar');setSearch(search,{replace:true});}});},[store?.id,loading]);
  useEffect(()=>{if(!store||!recoveryToken||!marketingConsent||phone.replace(/\D/g,'').length<10||!Object.values(cart).some(v=>v>0))return;const timer=setTimeout(()=>{void supabase.functions.invoke('store-recovery',{body:{action:'save',slug:store.slug,token:recoveryToken,phone,name,consent:true,items:Object.entries(cart).filter(([,qty])=>qty>0).map(([id,qty])=>({id,qty}))}});},1000);return()=>clearTimeout(timer);},[cart,phone,name,marketingConsent,recoveryToken,store?.id]);

  const cats = useMemo(() => Array.from(new Set(products.flatMap((p) => p.category?[String(p.category).split(' / ')[0],p.category]:[]))), [products]);
  const brands = Array.from(new Set(products.map(p => p.brand).filter(Boolean))) as string[];
  const shown = products.filter((p) => (!cat || p.category === cat || String(p.category).startsWith(cat+' / ')) && matchesAttributes(p,attributes) && (!brand || p.brand === brand) && (!q || [p.name,p.sku,p.brand,p.description].some(v=>String(v || "").toLowerCase().includes(q.toLowerCase())))).sort((a,b)=>sort==="price-low"?Number(a.price)-Number(b.price):sort==="price-high"?Number(b.price)-Number(a.price):a.name.localeCompare(b.name));
  const lines: CartLine[] = products.filter((p) => p.item_type !== 'service' && cart[p.id] > 0).map((p) => ({ product: p, qty: cart[p.id] }));
  const total = cartTotal(lines);
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const setQty = (id: string, qty: number) => setCart((c) => { const n = { ...c }; const product=products.find(p=>p.id===id); const safeQty=Math.max(0,Math.min(Math.floor(qty),Number(product?.stock_qty || 0))); if (safeQty <= 0) delete n[id]; else { if (safeQty > (c[id] || 0)) void storeEvent("add_to_cart", { value: Number(product?.price || 0), items: [{ id, price: product?.price }] }); n[id] = safeQty; } return n; });

  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<any>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const shipOpts = shippingOptions(store?.storefront_config, Number(store?.delivery_fee || 0));
  const [shipMethod, setShipMethod] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const method = shipOpts.some(o=>o.id===shipMethod) ? shipMethod : shipOpts[0]?.id;
  const needsAddress = shipOpts.find(o=>o.id===method)?.needsAddress ?? true;
  const priced = quote({ subtotal: total, physicalSubtotal: total, physicalQty: count, config: store?.storefront_config, deliveryFee: Number(store?.delivery_fee || 0), method, hasAddress: !!address.trim(), coupon });
  const fee = priced.fee;
  const applyCoupon = async () => {
    setCouponMsg("");
    const { data } = await supabase.functions.invoke("infinitepay", { body: { action: "coupon", store_slug: store.slug, code: couponCode.trim() } });
    if (data?.coupon) { setCoupon(data.coupon); setCouponMsg(`Cupom ${data.coupon.code} aplicado!`); } else { setCoupon(null); setCouponMsg("Cupom inválido ou expirado."); }
  };
  const minOrder = Number(store?.min_order || 0);
  const belowMin = minOrder > 0 && total < minOrder;
  const [payError, setPayError] = useState("");
  const createOrder = async (selected: CartLine[], customerName: string, delivery = "", comment = "") => {
    const { data, error } = await supabase.functions.invoke("infinitepay", { body: { action:"create_order", store_slug:store.slug, recovery_token:recoveryToken||undefined, customer_name:customerName, customer_phone:phone.replace(/\D/g,"") || undefined, customer_email:/^\S+@\S+\.\S+$/.test(email.trim())?email.trim():undefined, address:delivery, notes:comment, coupon: selected===lines ? coupon?.code : undefined, shipping: selected===lines ? method : undefined, items:selected.map(l=>({id:l.product.id,qty:l.qty})) } });
    if (error || !data?.order) { let msg=data?.error; try { msg = msg || (await (error as any)?.context?.json())?.error; } catch {} throw new Error(msg || "Não foi possível criar o pedido. Tente novamente."); }
    const order=data.order;
    localStorage.setItem(`last_order_${store.slug}`,order.tracking_token);
    setTrackingToken(order.tracking_token);
    return order;
  };
  const payment = async (order:any, digital=false) => {
    void storeEvent("begin_checkout", { value: Number(order.total || 0) });
    const {data}=await supabase.functions.invoke("infinitepay",{body:{order_id:order.id,token:order.tracking_token,redirect_url:`${window.location.origin}${window.location.pathname}?${digital?"obrigado":"pedido"}=${order.tracking_token}`}});
    if (!data?.url) throw new Error(data?.error || "Não foi possível abrir o pagamento agora.");
    return data.url;
  };
  const send = async (mode: "whatsapp" | "pay" = "whatsapp") => {
    if (belowMin || sending) return;
    setSending(true); setPayError("");
    try {
      const orderNotes=deliveryNotes(notes,needsAddress && store.storefront_config?.shipping?.preferred_time !== false,preferredDate,preferredTime);
      const order=await createOrder(lines,name.trim(),needsAddress?address.trim():"Retirada na loja",orderNotes);
      const trackingUrl=`${window.location.origin}${window.location.pathname}?pedido=${order.tracking_token}`;
      const msg=buildOrderMessage(lines,{name,address:needsAddress?address:"",notes:orderNotes,orderNo:order.order_no,storeName:store.store_name,fee})+`\nAcompanhe seu pedido: ${trackingUrl}`;
      const waUrl=`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(msg)}`;
      if (mode==="pay") { window.location.href=await payment(order); return; }
      setDone({...order,wa_url:waUrl}); setCart({}); setOpen(false);
      window.open(waUrl,"_blank","noopener,noreferrer");
    } catch(error) { setPayError(error instanceof Error?error.message:"Não foi possível concluir o pedido."); }
    setSending(false);
  };

  const buyNow = async (p: any, qty = 1) => {
    if (sending) return;
    if(p.item_type!=='service'){setQty(p.id,Math.max(cart[p.id]||0,qty));closeItem();setOpen(true);return;}
    setSending(true); setPayError("");
    try {
      const order=await createOrder([{product:p,qty:p.item_type==="service"?1:qty}],name.trim() || "Cliente");
      if (store.infinitepay_enabled) {window.location.href=await payment(order,p.item_type==="service" || p.delivery_type==="digital");return;}
      window.open(`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Pedido #${order.order_no}: ${p.name}`)}`,"_blank","noopener,noreferrer");
    } catch(error) {setPayError(error instanceof Error?error.message:"Não foi possível abrir o pagamento.");setAutoPay(false);}
    setSending(false);
  };
  useEffect(() => { if (autoPay && viewItem && store) { setAutoPay(false); buyNow(viewItem); } }, [autoPay, viewItem, store]);
  const closeItem = () => { setViewItem(null); if (search.get("item") || search.get("pagar")) { search.delete("item"); search.delete("pagar"); setSearch(search, { replace: true }); } };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Carregando...</div>;
  if (!store) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loja não encontrada.</div>;
  const {className:themeClass,style}=storeThemeStyle(store);
  const bgStyle=style as React.CSSProperties;
  const layout=store.storefront_config?.layout || "grid";
  const layoutCls=storeCatalogClasses(store.storefront_config);

  return (
    <div className={`min-h-screen bg-background text-foreground pb-24 ${themeClass}`} style={bgStyle}>
      <StorefrontHeader store={store} q={q} onSearch={setQ} categories={cats} category={cat} onCategory={setCat} count={count} onCart={()=>setOpen(true)} onTrack={()=>{setTrackingToken(localStorage.getItem(`last_order_${store.slug}`) || "");setTracking(true);}} />
      {!q&&!cat&&!brand&&!Object.values(attributes).some(Boolean)&&<StoreHomeSections store={store} products={products} cart={cart} onQuantity={setQty} onView={setViewItem} onCategory={setCat}/>}
      <section className="max-w-7xl mx-auto px-4 pt-6 flex flex-wrap justify-between items-center gap-3">
        <div><h2 className="text-xl font-bold">{cat || store.storefront_config?.catalog_title || "Produtos"}</h2><p className="text-xs text-muted-foreground">{shown.length} itens</p></div>
        <div className="flex flex-wrap gap-2">
          {attributeOptions(products).map(a=><select key={a.key} aria-label={`Filtrar por ${a.key}`} className="h-10 px-3 rounded-md bg-background border border-input text-sm" value={attributes[a.key]||''} onChange={e=>setAttributes(v=>({...v,[a.key]:e.target.value}))}><option value="">{a.key}: todos</option>{a.values.map(v=><option key={v}>{v}</option>)}</select>)}
          {brands.length>0 && <select aria-label="Filtrar por marca" className="h-10 px-3 rounded-md bg-background border border-input text-sm" value={brand} onChange={e=>setBrand(e.target.value)}><option value="">Todas as marcas</option>{brands.map(b=><option key={b}>{b}</option>)}</select>}
          <select aria-label="Ordenar catálogo" className="h-10 px-3 rounded-md bg-background border border-input text-sm" value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Nome</option><option value="price-low">Menor preço</option><option value="price-high">Maior preço</option></select>
        </div>
      </section>
      <main className={`max-w-7xl mx-auto px-4 py-5 grid ${layoutCls.main}`}>
        {shown.map(p => <StoreProductCard key={p.id} product={p} config={store.storefront_config} whatsapp={store.whatsapp} qty={cart[p.id] || 0} onQuantity={qty=>setQty(p.id,qty)} onView={()=>setViewItem(p)} />)}
        {shown.length === 0 && <p className="col-span-full text-center text-muted-foreground py-10">Nenhum produto encontrado.</p>}
      </main>

<StorefrontFooter store={store} onTrack={()=>{setTrackingToken(localStorage.getItem(`last_order_${store.slug}`)||"");setTracking(true);}} />
      {thanks && <ThankYou token={thanks} products={products} themeClass={themeClass} themeStyle={bgStyle} onClose={()=>{setThanks("");search.delete("obrigado");setSearch(search,{replace:true});}} onBuy={(p)=>{setThanks("");setViewItem(p);}} />}
      <OrderTracking open={tracking} onClose={()=>setTracking(false)} token={trackingToken || undefined} store={store} themeClass={themeClass} themeStyle={bgStyle} />
      {count > 0 && (
        <div className="fixed bottom-0 inset-x-0 p-3 bg-background border-t border-border">
          <Button className="store-buy-button w-full max-w-7xl mx-auto flex h-12 text-base"  onClick={() => setOpen(true)}>
            <ShoppingCart className="h-5 w-5 mr-2" />Ver cesta ({count}) · {brl(total)}
          </Button>
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className={`max-h-[90vh] overflow-y-auto bg-background text-foreground ${themeClass}`} style={bgStyle}>
          <SheetHeader><SheetTitle>Sua cesta</SheetTitle></SheetHeader>
          {!count && <p className="py-6 text-muted-foreground">Seu carrinho está vazio.</p>}
          <div className="space-y-2 py-3">
            {lines.map((l) => (
              <div key={l.product.id} className="flex justify-between text-sm gap-2">
                <span>{l.qty}x {l.product.name}</span>
                <span className="font-medium">{brl(unitPrice(l.product, l.qty) * l.qty)}</span>
              </div>
            ))}
            {priced.promo > 0 && <div className="flex justify-between text-sm border-t border-border pt-2"><span>Promoção por quantidade</span><span>-{brl(priced.promo)}</span></div>}
            {priced.couponDiscount > 0 && <div className="flex justify-between text-sm"><span>Cupom {coupon?.code}</span><span>-{brl(priced.couponDiscount)}</span></div>}
            {priced.couponError && <p className="text-xs text-destructive">{priced.couponError}</p>}
            <div className="flex justify-between text-sm border-t border-border pt-2"><span>Entrega</span><span>{fee > 0 ? brl(fee) : "Grátis"}</span></div>
            {Number(store.storefront_config?.shipping?.free_above || 0) > 0 && fee > 0 && <p className="text-xs text-muted-foreground">Frete grátis acima de {brl(Number(store.storefront_config.shipping.free_above))}.</p>}
            <div className="flex justify-between font-bold border-t border-border pt-2"><span>Total</span><span>{brl(priced.total)}</span></div>
          </div>
          <div className="space-y-2">
            <Input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
            <Input placeholder="Seu WhatsApp com DDD" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} />
            <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={marketingConsent} onChange={e=>{setMarketingConsent(e.target.checked);if(!e.target.checked&&recoveryToken)void supabase.functions.invoke('store-recovery',{body:{action:'revoke',slug:store.slug,token:recoveryToken}});}}/>Salvar minha cesta e receber lembretes no WhatsApp (opcional)</label>
            <Label htmlFor="shipping-choice">Como deseja receber?</Label>
            <select id="shipping-choice" aria-label="Forma de entrega" className="h-10 w-full px-3 rounded-md bg-background border border-input text-sm" value={method} onChange={e=>setShipMethod(e.target.value)}>{shipOpts.map(o=><option key={o.id} value={o.id}>{o.label}{o.fee>0?` · ${brl(o.fee)}`:" · Grátis"}</option>)}</select>
            <div className="flex gap-2"><Input placeholder="Cupom de desconto" value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} maxLength={40} /><Button type="button" variant="outline" disabled={!couponCode.trim()} onClick={applyCoupon}>Aplicar</Button></div>
            {couponMsg && <p className="text-xs text-muted-foreground">{couponMsg}</p>}
            {needsAddress && <Input placeholder="Endereço de entrega" value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} />}
            {needsAddress && store.storefront_config?.shipping?.preferred_time !== false && <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1"><Label htmlFor="preferred-date">Data preferida para entrega (opcional)</Label><Input id="preferred-date" type="date" value={preferredDate} onChange={e=>setPreferredDate(e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor="preferred-time">Melhor horário para entrega (opcional)</Label><Input id="preferred-time" type="time" value={preferredTime} onChange={e=>setPreferredTime(e.target.value)} /></div>
              <p className="sm:col-span-2 text-xs text-muted-foreground">Data e horário sujeitos à confirmação da loja.</p>
            </div>}
            <Textarea placeholder="Observações (opcional)" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={350} />
            {belowMin && <p className="text-sm text-destructive">Pedido mínimo: {brl(minOrder)}. Faltam {brl(minOrder - total)}.</p>}
            {store.infinitepay_enabled && (
              <Button className="store-buy-button w-full h-12 text-base"  disabled={!count || !name.trim() || (needsAddress&&!address.trim()) || belowMin || sending} onClick={() => send("pay")}>
                {sending ? "Abrindo pagamento..." : "💳 Pagar agora (Pix ou Cartão)"}
              </Button>
            )}
            {payError && <p className="text-sm text-destructive">{payError}</p>}
            <Button className="store-whatsapp-button w-full h-12 text-base" variant={store.infinitepay_enabled ? "outline" : "default"}  disabled={!count || !name.trim() || (needsAddress&&!address.trim()) || belowMin || sending} onClick={() => send("whatsapp")}>
              <MessageCircle className="h-5 w-5 mr-2" />{sending ? "Enviando..." : "Enviar pedido no WhatsApp"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={!!done} onOpenChange={(v) => !v && setDone(null)}>
        <SheetContent side="bottom" className={`max-h-[90vh] overflow-y-auto bg-background text-foreground ${themeClass}`} style={bgStyle}>
          <SheetHeader><SheetTitle>✅ Pedido #{done?.order_no} enviado!</SheetTitle></SheetHeader>
          {done && (
            <div className="space-y-2 py-3 text-sm">
              {done.items.map((i: any) => <div key={i.id} className="flex justify-between"><span>{i.qty}x {i.name}</span><span>{brl(i.unit_price * i.qty)}</span></div>)}
              <div className="flex justify-between border-t border-border pt-2"><span>Entrega</span><span>{brl(done.delivery_fee)}</span></div>
              <div className="flex justify-between font-bold"><span>Total</span><span>{brl(done.total)}</span></div>
              {done.notes && <p className="whitespace-pre-line">{done.notes}</p>}
              <p className="text-xs text-muted-foreground">A loja vai confirmar seu pedido pelo WhatsApp.</p>
              <Button variant="outline" className="w-full" onClick={()=>{setDone(null);setTracking(true);}}>Acompanhar pedido</Button>
              {done.payment_link && <Button className="w-full" asChild><a href={done.payment_link} target="_blank" rel="noreferrer">💳 Pagar agora (Pix ou cartão)</a></Button>}
              <Button variant="outline" className="w-full" onClick={() => printReceipt(done, store.store_name)}>Imprimir / Salvar comprovante</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
      <Dialog open={!!viewItem} onOpenChange={(v) => !v && closeItem()}>
        <DialogContent className={`max-w-lg max-h-[90vh] overflow-y-auto bg-background text-foreground ${themeClass}`} style={bgStyle}>
          {viewItem && (() => { const isSvc = viewItem.item_type === "service"; const q = cart[viewItem.id] || 0; return (
            <div className="space-y-3">
              <DialogHeader><DialogTitle>{viewItem.name}</DialogTitle></DialogHeader>
              <StoreProductGallery key={viewItem.id} product={viewItem}/>
              {productVariants(viewItem,products).length>1&&<div className="flex flex-wrap gap-2">{productVariants(viewItem,products).map(p=><Button key={p.id} variant={p.id===viewItem.id?'default':'outline'} onClick={()=>setViewItem(p)}>{Object.values(p.metadata?.attributes||{}).join(' · ')||p.name}</Button>)}</div>}
              {viewItem.price != null && <p className="text-xl font-bold">{brl(Number(viewItem.price))}<span className="text-sm font-normal text-muted-foreground"> /{viewItem.unit}</span></p>}
              {viewItem.description && <p className="text-sm text-muted-foreground whitespace-pre-line">{viewItem.description}</p>}
              {autoPay || (sending && isSvc) ? <p className="text-sm text-muted-foreground">Abrindo o pagamento...</p> : null}
              {viewItem.delivery_type === "digital" && <div className="space-y-2 rounded-md border border-border p-3"><p className="text-xs text-muted-foreground">Produto digital: o acesso chega no seu WhatsApp assim que o pagamento for confirmado.</p><Input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} /><Input placeholder="Seu WhatsApp com DDD" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} /><Input type="email" placeholder="Seu e-mail (para entrar na área de membros)" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} /></div>}
              {payError && <p className="text-xs text-destructive">{payError}</p>}
              {viewItem.price != null && (
                <Button className="store-buy-button w-full"  disabled={sending || (!isSvc && Number(viewItem.stock_qty)<=0) || (viewItem.delivery_type==="digital" && (!name.trim() || phone.replace(/\D/g,"").length<10 || !/^\S+@\S+\.\S+$/.test(email.trim())))} onClick={() => buyNow(viewItem, isSvc ? 1 : Math.max(1, q))}>{sending ? "Abrindo pagamento..." : isSvc ? "💳 Contratar e pagar agora" : "Comprar na loja"}</Button>
              )}
              {!isSvc && <Button variant="outline" className="w-full" disabled={q>=Number(viewItem.stock_qty)} onClick={() => { setQty(viewItem.id, q + 1); closeItem(); }}><ShoppingCart className="h-4 w-4 mr-1" />{q > 0 ? `Adicionar mais um (${q} na cesta)` : "Adicionar à cesta"}</Button>}
              {togetherSelection(viewItem,products).length>0&&<section className="border-t border-border pt-3 space-y-2"><h3 className="font-semibold">Compre junto</h3>{togetherSelection(viewItem,products).map(p=><div key={p.id} className="flex items-center gap-2"><span className="flex-1 text-sm">{p.name} · {brl(Number(p.price))}</span><Button variant="outline" size="sm" disabled={Number(p.stock_qty)<=Number(cart[p.id]||0)} onClick={()=>setQty(p.id,(cart[p.id]||0)+1)}><Plus className="h-4 w-4"/></Button></div>)}</section>}
              {productWhatsAppUrl(store.whatsapp,viewItem.name,q || 1) && <Button variant="outline" className="store-whatsapp-button w-full" asChild><a href={productWhatsAppUrl(store.whatsapp,viewItem.name,q || 1) || undefined} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />Comprar no WhatsApp</a></Button>}
            </div>); })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
