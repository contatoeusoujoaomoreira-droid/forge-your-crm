import StoreButtonColors from "./StoreButtonColors";
import StoreShippingSettings from "./StoreShippingSettings";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { ShoppingCart, ExternalLink, Copy, Globe, Upload, ImageIcon } from "lucide-react";
import FiscalSettings from "../operations/FiscalSettings";
import StorePromotions from "./StorePromotions";
import { STORE_IMAGE_ACCEPT, STORE_IMAGE_SPECS, validateStoreImage } from "@/lib/storeAppearance";
import { validTrackingConfig } from "@/lib/storeTracking";
import StoreContentEditor from "./StoreContentEditor";
import StoreHomeEditor from "./StoreHomeEditor";
import StoreRecoveryPanel from './StoreRecoveryPanel';
import StoreThemesGallery from "./StoreThemesGallery";
import StoreThemePreview from "@/components/store/StoreThemePreview";
import { updateStoreConfig } from "@/lib/storeThemes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOTIFY_EVENTS } from "../../../../supabase/functions/_shared/orderNotify";

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

export type StoreSettingsView = "appearance" | "company" | "commerce" | "promotions" | "recovery" | "messages" | "fiscal";
export default function StoreSettings({ view = "appearance" }: { view?: StoreSettingsView }) {
  const { user } = useAuth();
  const [s, setS] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const groups: Record<StoreSettingsView, [string, string][]> = {
    appearance: [["visual", "Identidade e modelo"], ["inicio", "Vitrines e banners"], ["rodape", "Políticas e rodapé"]],
    company: [["geral", "Dados da empresa"]],
    commerce: [["pagamento", "Pagamentos e entrega"], ["anuncios", "Anúncios e feed"]],
    promotions: [["promocoes", "Cupons e promoções"]],
    recovery: [["recuperacao", "Recuperação e clientes"]],
    messages: [["mensagens", "Mensagens de pedidos"]],
    fiscal: [["fiscal", "Fiscal e NFC-e"]],
  };
  const titles: Record<StoreSettingsView, string> = { appearance: "Minha loja virtual", company: "Dados da empresa", commerce: "Pagamentos e canais", promotions: "Cupons e promoções", recovery: "Recuperação e clientes", messages: "Mensagens de pedidos", fiscal: "Fiscal e NFC-e" };
  const [previewProducts, setPreviewProducts] = useState<any[]>([]);
  const [ipTest, setIpTest] = useState<{ ok: boolean; message: string } | null>(null);
  const [ipTesting, setIpTesting] = useState(false);
  const testInfinitePay = async () => {
    setIpTesting(true); setIpTest(null);
    const { data, error } = await supabase.functions.invoke("infinitepay?action=test", { body: { handle: s.infinitepay_handle || "" } });
    setIpTest(error ? { ok: false, message: "Não foi possível testar agora. Tente de novo." } : data);
    setIpTesting(false);
  };

  const [uploading, setUploading] = useState<string | null>(null);
  const uploadImg = async (field: "logo_url" | "banner_url" | "mobile_banner" | "extra_banner", file?: File) => {
    if (!user || !file) return;
    const invalid=validateStoreImage(file);
    if (invalid) {toast.error(invalid);return;}
    setUploading(field);
    const path = `${user.id}/store/${field}-${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error } = await supabase.storage.from("chat-media").upload(path, file, { upsert: true });
    setUploading(null);
    if (error) { toast.error("Falha ao enviar: " + error.message); return; }
    const { data } = supabase.storage.from("chat-media").getPublicUrl(path);
    setS((x: any) => field === "extra_banner" ? updateStoreConfig(x,"banners",[...(x.storefront_config?.banners || []),data.publicUrl]) : field === "mobile_banner" ? ({...x,storefront_config:{...x.storefront_config,mobile_banner:data.publicUrl}}) : ({ ...x, [field]: data.publicUrl }));
    toast.success("Imagem enviada! Clique em Salvar loja.");
  };
  const imageValue = (field:string) => field === "mobile_banner" ? s.storefront_config?.mobile_banner : s[field];
  const config = (key:string,value:any) => setS((x:any)=>updateStoreConfig(x,key,value));
  const ImgField = ({ field, label, wide }: { field: "logo_url" | "banner_url" | "mobile_banner"; label: string; wide?: boolean }) => (
    <div><Label>{label}</Label>
      <div className="flex items-center gap-3 mt-1">
        {imageValue(field) ? <img src={imageValue(field)} alt="" className={wide ? "h-16 w-32 rounded-md object-cover border border-border" : "h-16 w-16 rounded-md object-contain border border-border"} /> : <div className={`${wide ? "h-16 w-32 rounded-md" : "h-16 w-16 rounded-md"} border border-dashed border-border flex items-center justify-center text-muted-foreground`}><ImageIcon className="h-5 w-5" /></div>}
        <label className="cursor-pointer"><input type="file" accept={STORE_IMAGE_ACCEPT} className="hidden" onChange={(e) => { uploadImg(field, e.target.files?.[0]); e.target.value = ""; }} />
          <span className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-sm hover:bg-muted"><Upload className="h-4 w-4" />{uploading === field ? "Enviando..." : imageValue(field) ? "Trocar imagem" : "Enviar imagem"}</span></label>
        {imageValue(field) && <Button type="button" variant="ghost" size="sm" onClick={() => field === "mobile_banner" ? config(field,null) : setS({ ...s, [field]: null })}>Remover</Button>}
      </div>
      <p className="text-xs text-muted-foreground mt-2">Recomendado: {STORE_IMAGE_SPECS[field].width} × {STORE_IMAGE_SPECS[field].height} px · JPG, PNG ou WEBP · até 5 MB</p>
    </div>
  );

  useEffect(() => {
    if (!user) return;
    supabase.from("store_settings").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      setS(data || { store_name: "Minha Loja", slug: `loja-${user.id.slice(0, 6)}`, whatsapp: "", logo_url: "", primary_color: "#84cc16", welcome_text: "", is_published: false });
    });
    supabase.from("products_services").select("id,name,description,category,unit,price,wholesale_price,wholesale_min_qty,stock_qty,images,sku,brand,metadata").eq("user_id",user.id).eq("is_active",true).eq("show_in_catalog",true).eq("item_type","product").order("name").then(({data,error})=>{
      if(error)toast.error("Não foi possível carregar os produtos da demonstração.");
      setPreviewProducts(data||[]);
    });
  }, [user]);

  const save = async () => {
    if (!user || !s) return;
    const slug = slugify(s.slug || s.store_name);
    if (!slug) { toast.error("Informe o endereço da loja"); return; }
    const digits = String(s.whatsapp || "").replace(/\D/g, "");
    if (s.is_published && digits.length < 10) { toast.error("Informe o WhatsApp com DDD para receber os pedidos"); return; }
    const tErr = validTrackingConfig(s.storefront_config?.tracking || {});
    if (tErr) { toast.error(tErr); return; }
    setSaving(true);
    const custom_domain = String(s.custom_domain || "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "") || null;
    const infinitepay_handle = String(s.infinitepay_handle || "").trim().replace(/^\$/, "") || null;
    if (s.infinitepay_enabled && !infinitepay_handle) { toast.error("Informe sua InfiniteTag para receber pagamentos"); setSaving(false); return; }
    const payload = { ...s, infinitepay_handle, slug, whatsapp: digits, user_id: user.id, custom_domain };
    delete payload.id; delete payload.created_at; delete payload.updated_at;
    const { data, error } = await supabase.from("store_settings").upsert(payload, { onConflict: "user_id" }).select().single();
    setSaving(false);
    if (error) { toast.error(error.message.includes("slug") ? "Esse endereço já está em uso, escolha outro" : error.message); return; }
    setS(data); toast.success("Loja salva!");
  };

  if (!s) return <p className="text-sm text-muted-foreground">Carregando...</p>;
  const url = `${window.location.origin}/loja/${slugify(s.slug || "")}`;

  return (
    <div className="space-y-4 w-full min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><ShoppingCart className="h-6 w-6 text-primary" />{titles[view]}</h2>

        </div>
        <div className="flex items-center gap-3">
          {view === "appearance" && <div className="flex items-center gap-2"><Switch checked={s.is_published} onCheckedChange={(v) => setS({ ...s, is_published: v })} /><Label>{s.is_published ? "Publicada" : "Despublicada"}</Label></div>}
          <Button onClick={save} disabled={saving}>{saving ? "Salvando..." : "Salvar loja"}</Button>
        </div>
      </div>
      {view === "appearance" && s.id && (
        <Card className="p-3 flex flex-wrap items-center gap-2">
          <Label className="shrink-0">Link da loja</Label>
          <Input readOnly value={url} className="flex-1 min-w-[200px]" />
          <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copiado!"); }}><Copy className="h-4 w-4" /></Button>
          <Button variant="outline" size="icon" asChild><a href={url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /></a></Button>
          {!s.is_published && <p className="w-full text-xs text-destructive">A loja está despublicada — ligue "Publicada" para os clientes verem.</p>}
        </Card>
      )}
      <Tabs key={view} defaultValue={groups[view][0][0]}>
        {groups[view].length > 1 && <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent border-b border-border rounded-none justify-start">
          {groups[view].map(([id, label]) => <TabsTrigger key={id} value={id}>{label}</TabsTrigger>)}
        </TabsList>}
        <TabsContent value="geral"><div className="p-4 grid gap-4 md:grid-cols-2">
        <div><Label>Nome da loja</Label><Input value={s.store_name} onChange={(e) => setS({ ...s, store_name: e.target.value })} /></div>
        <div><Label>Endereço da loja</Label>
          <div className="flex items-center gap-1 text-sm"><span className="text-muted-foreground whitespace-nowrap">{window.location.origin}/loja/</span><Input value={s.slug} onChange={(e) => setS({ ...s, slug: slugify(e.target.value) })} /></div>
        </div>
        <div><Label>WhatsApp que recebe os pedidos (com DDD)</Label><Input value={s.whatsapp || ""} onChange={(e) => setS({ ...s, whatsapp: e.target.value })} placeholder="5511999998888" /></div>
        
        {[ ["legal_name", "Razão social"], ["cnpj", "CNPJ"], ["state_registration", "Inscrição estadual"], ["address", "Endereço completo"], ["city", "Cidade"], ["state", "UF"] ].map(([key,label]) => <div key={key}><Label htmlFor={`company-${key}`}>{label}</Label><Input id={`company-${key}`} value={s.storefront_config?.company?.[key] || ""} onChange={e=>config("company", {...s.storefront_config?.company, [key]:e.target.value})}/></div>)}
        <div><Label>Horário de funcionamento</Label><Input value={s.opening_hours || ""} onChange={(e) => setS({ ...s, opening_hours: e.target.value })} placeholder="Seg a Sáb, 8h às 18h" /></div>
        </div></TabsContent>

        <TabsContent value="visual"><details className="border-b border-border py-4 mb-4"><summary className="cursor-pointer text-sm font-medium">Escolher um tema</summary><div className="mt-4"><StoreThemesGallery store={s} products={previewProducts} onChange={setS} /></div></details><div className="p-4 grid gap-6 md:grid-cols-2">
        <div className="space-y-4"><ImgField field="logo_url" label="Logo da loja" />
        <ImgField field="banner_url" label="Banner principal" wide /><ImgField field="mobile_banner" label="Banner para celular" wide /></div>
        <div className="space-y-4"><div><Label>Fundo da loja</Label>
          <div className="grid grid-cols-3 gap-2 mt-1">
            {[["dark", "Escuro"], ["light", "Claro"], ["custom", "Personalizado"]].map(([v, l]) => (
              <Button key={v} type="button" variant={(s.store_theme || "dark") === v ? "default" : "outline"} onClick={() => setS({ ...s, store_theme: v, store_bg_color: v === "custom" ? (s.store_bg_color || "#f5f0e8") : s.store_bg_color })}>{l}</Button>
            ))}
          </div>
          {s.store_theme === "custom" && <div className="flex items-center gap-2 mt-2"><Input type="color" className="h-10 w-24 p-1" value={s.store_bg_color || "#f5f0e8"} onChange={(e) => setS({ ...s, store_bg_color: e.target.value })} /><span className="text-xs text-muted-foreground">Cor do fundo. O texto se ajusta sozinho para ficar legível.</span></div>}
        </div>
        <div><Label>Cor principal</Label>{s.storefront_config?.palette && !s.primary_color ? <Button type="button" variant="outline" className="block mt-1" onClick={()=>setS({...s,primary_color:"#84cc16"})}>Personalizar cor do tema</Button> : <Input aria-label="Cor principal" type="color" className="h-10 w-24 p-1" value={s.primary_color || "#84cc16"} onChange={(e) => setS({ ...s, primary_color: e.target.value })} />}{s.storefront_config?.palette&&s.primary_color&&<Button variant="link" size="sm" onClick={()=>setS({...s,primary_color:null})}>Usar cor original do tema</Button>}</div>
        <div><Label>Mensagem de boas-vindas</Label><Textarea rows={2} value={s.welcome_text || ""} onChange={(e) => setS({ ...s, welcome_text: e.target.value })} placeholder="Ex: Entregamos em toda a região em até 24h!" /></div></div>
        <StoreButtonColors config={s.storefront_config} primaryColor={s.primary_color} onConfig={config} />
        <div className="md:col-span-2 border-t border-border pt-4 space-y-3"><Label>Modelo da loja</Label>
          <div className="grid gap-2 sm:grid-cols-3">
            {[["grid","Vitrine","Fotos grandes em destaque, ideal para varejo."],["list","Atacado / Distribuidora","Lista compacta com SKU e quantidade rápida."],["compact","Catálogo Express","Cards menores, mais produtos por tela."]].map(([v,l,d]) => (
              <Button key={v} type="button" variant="outline" onClick={() => config("layout", v)} className={`text-left h-auto whitespace-normal block p-3 ${(s.storefront_config?.layout || "grid") === v ? "border-primary bg-primary/10" : "border-border"}`}><span className="block font-semibold text-sm">{l}</span><span className="block text-xs text-muted-foreground">{d}</span></Button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["header_layout","Cabeçalho",[["classic","Busca em destaque"],["centered","Marca centralizada"],["minimal","Discreto"]],"classic"],
              ["image_ratio","Formato das fotos",[["square","Quadradas"],["portrait","Verticais"],["landscape","Horizontais"]],"square"],
              ["font_style","Tipografia dos títulos",[["sans","Moderna"],["serif","Editorial"]],"sans"],
              ["desktop_columns","Produtos por linha no computador",[["3","3 produtos"],["4","4 produtos"],["5","5 produtos"]],"4"],
              ["mobile_columns","Produtos por linha no celular",[["2","2 produtos"],["3","3 produtos"]],"2"],
              ["banner_width","Largura do banner",[["contained","Alinhado ao catálogo"],["full","Largura completa"]],"contained"],
            ].map(([key,label,options,fallback])=><div key={String(key)}><Label htmlFor={String(key)}>{String(label)}</Label><select id={String(key)} className="mt-1 h-10 w-full px-3 rounded-md border border-input bg-background text-foreground text-sm" value={s.storefront_config?.[String(key)]||String(fallback)} onChange={e=>config(String(key),e.target.value)}>{(options as string[][]).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>)}
          </div>
          <div className="flex flex-wrap gap-5">{[["show_benefits","Barra de benefícios"],["show_categories","Seção de categorias"]].map(([k,l])=><div key={k} className="flex items-center gap-2"><Switch id={k} checked={s.storefront_config?.[k]!==false} onCheckedChange={v=>config(k,v)} /><Label htmlFor={k}>{l}</Label></div>)}</div>
          <h3 className="font-semibold pt-3">Prévia da aparência</h3>
          <StoreThemePreview store={s} products={previewProducts} />
        </div>
        </div></TabsContent>
        <TabsContent value="conteudo"><StoreContentEditor store={s} onConfig={config} section="header" onUploadBanner={file=>uploadImg("extra_banner",file)} uploading={uploading==="extra_banner"} /><h3 className="font-semibold mb-3">Prévia da loja</h3><StoreThemePreview store={s} products={previewProducts} /></TabsContent>
        <TabsContent value="inicio"><StoreContentEditor store={s} onConfig={config} section="header" onUploadBanner={file=>uploadImg("extra_banner",file)} uploading={uploading==="extra_banner"} /><StoreHomeEditor store={s} products={previewProducts} onConfig={config}/><StoreThemePreview store={s} products={previewProducts}/></TabsContent>
        <TabsContent value="rodape"><StoreContentEditor store={s} onConfig={config} section="footer" onUploadBanner={file=>uploadImg("extra_banner",file)} uploading={uploading==="extra_banner"} /><h3 className="font-semibold mb-3">Prévia da loja</h3><StoreThemePreview store={s} products={previewProducts} /></TabsContent>
        <TabsContent value="pagamento"><Card className="p-4 space-y-4">
        <StoreShippingSettings config={s.storefront_config} setConfig={config} />
        <div className="grid grid-cols-2 gap-2">
          <div><Label>Pedido mínimo (R$)</Label><Input type="number" min={0} value={s.min_order ?? 0} onChange={(e) => setS({ ...s, min_order: Math.max(0, Number(e.target.value) || 0) })} /></div>
          <div><Label>Taxa de entrega (R$)</Label><Input type="number" min={0} value={s.delivery_fee ?? 0} onChange={(e) => setS({ ...s, delivery_fee: Math.max(0, Number(e.target.value) || 0) })} /></div>
        </div>
        <div className="space-y-2 rounded-md border border-border p-3">
          <div className="flex items-center justify-between gap-2">
            <div><Label>Receber pagamento online (InfinitePay)</Label><p className="text-[11px] text-muted-foreground">Cliente paga por Pix ou cartão. A loja e o agente de IA enviam o link de pagamento.</p></div>
            <Switch checked={!!s.infinitepay_enabled} onCheckedChange={(v) => setS({ ...s, infinitepay_enabled: v })} />
          </div>
          {s.infinitepay_enabled && (
            <ol className="text-xs text-muted-foreground list-decimal pl-4 space-y-1 rounded-md bg-muted/40 p-3">
              <li>Ainda não tem conta? <a className="text-primary underline" href="https://www.infinitepay.io" target="_blank" rel="noreferrer">Crie grátis na InfinitePay</a> (baixe o app e cadastre-se com CPF ou CNPJ).</li>
              <li>No app, toque no seu perfil e copie sua <b>InfiniteTag</b> (o nome que começa com $).</li>
              <li>Ative o checkout online: <a className="text-primary underline" href="https://app.infinitepay.io" target="_blank" rel="noreferrer">abra o painel da InfinitePay</a> → Checkout / Link de pagamento → ativar.</li>
              <li>Cole a tag abaixo (sem o $), clique em <b>Testar conexão</b> e depois em <b>Salvar loja</b>.</li>
            </ol>
          )}
          {s.infinitepay_enabled && (
            <div><Label>Sua InfiniteTag</Label><Input value={s.infinitepay_handle || ""} onChange={(e) => setS({ ...s, infinitepay_handle: e.target.value })} placeholder="minha_loja (sem o $)" />
              <p className="text-[11px] text-muted-foreground mt-1">Encontre no app InfinitePay, no seu perfil. O dinheiro cai direto na sua conta InfinitePay.</p>
              <Button type="button" variant="outline" size="sm" className="mt-2" disabled={ipTesting} onClick={testInfinitePay}>{ipTesting ? "Testando..." : "🔍 Testar conexão com a InfinitePay"}</Button>
              {ipTest && <p className={`text-xs mt-2 ${ipTest.ok ? "text-primary" : "text-destructive"}`}>{ipTest.ok ? "✅ " : "⚠️ "}{ipTest.message}</p>}
            </div>
          )}
        </div>
        </Card></TabsContent>
        <TabsContent value="anuncios"><Card className="p-4 space-y-4">
          <div><Label>Link do Feed XML (Google Shopping, Catálogo Meta, TikTok)</Label>
            <div className="flex gap-2 mt-1"><Input readOnly value={`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/catalog-feed?slug=${slugify(s.slug || "")}`} /><Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/catalog-feed?slug=${slugify(s.slug || "")}`); toast.success("Link do feed copiado!"); }}><Copy className="h-4 w-4" /></Button></div>
            <p className="text-xs text-muted-foreground mt-1">Cole esse link no Gerenciador de Comércio da Meta, no Google Merchant Center ou no TikTok. Só aparecem produtos visíveis na loja publicada, com preço e foto.</p></div>
          <div className="flex items-center gap-2 border-t border-border pt-4"><Switch checked={!!s.storefront_config?.tracking?.enabled} onCheckedChange={v => config("tracking", { ...(s.storefront_config?.tracking || {}), enabled: v })} /><Label>Ativar pixels de anúncios (com aviso de privacidade ao visitante)</Label></div>
          <div className="grid gap-3 md:grid-cols-2">
            {[["meta_pixel_id","ID do Pixel Meta","1234567890123"],["ga4_id","ID do Google Analytics (GA4)","G-XXXXXXX"],["google_ads_id","ID do Google Ads","AW-123456789"],["google_ads_label","Rótulo de conversão Google Ads (compra)","AbCdEf123"],["tiktok_pixel_id","ID do Pixel TikTok","C1ABCDEF23GHIJ"]].map(([k,l,ph]) => <div key={k}><Label>{l}</Label><Input value={s.storefront_config?.tracking?.[k] || ""} placeholder={ph} onChange={e => config("tracking", { ...(s.storefront_config?.tracking || {}), [k]: e.target.value.trim() })} /></div>)}
          </div>
          <p className="text-xs text-muted-foreground">Eventos enviados: visita, produto visto, adicionar ao carrinho, início do pagamento e compra confirmada. Disparam assim que o visitante abre a loja.</p>
        </Card></TabsContent>
        <TabsContent value="mensagens"><Card className="p-4 space-y-4">
          <p className="text-sm text-muted-foreground">O WhatsApp conectado da loja envia estas mensagens ao cliente automaticamente. Ligue só as que quiser. Use {"{nome}"}, {"{pedido}"} e {"{total}"} no texto.</p>
          {(() => { const n = s.storefront_config?.notifications || {}; const set = (k: string, v: any) => config("notifications", { ...n, [k]: { ...(n[k] || {}), ...v } }); return <>
            {Object.entries(NOTIFY_EVENTS).map(([k, d]) => <div key={k} className="space-y-2 rounded-md border border-border p-3">
              <div className="flex items-center justify-between gap-2"><Label>{d.label}</Label><Switch checked={!!n[k]?.enabled} onCheckedChange={v => set(k, { enabled: v })} /></div>
              {n[k]?.enabled && <Textarea rows={2} maxLength={1000} value={n[k]?.text ?? d.text} onChange={e => set(k, { text: e.target.value })} />}
            </div>)}
          </>; })()}
        </Card></TabsContent>
        <TabsContent value="promocoes"><StorePromotions config={s.storefront_config} setConfig={config} /></TabsContent>
        <TabsContent value="recuperacao"><StoreRecoveryPanel store={s} onConfig={config}/></TabsContent>
        <TabsContent value="fiscal"><FiscalSettings config={s.storefront_config} onConfig={config}/></TabsContent>
      </Tabs>
    </div>
  );
}
