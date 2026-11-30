import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Minus, Plus, Trash2, Search, Target, Printer, MessageCircle } from "lucide-react";
import { posTotal, change, goalProgress } from "@/lib/pos";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const METHODS = [["dinheiro", "Dinheiro"], ["pix", "Pix"], ["debito", "Cartão débito"], ["credito", "Cartão crédito"]] as const;

export default function PosPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<{ p: any; qty: number }[]>([]);
  const [discount, setDiscount] = useState("");
  const [method, setMethod] = useState<string>("dinheiro");
  const [paid, setPaid] = useState("");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState<any>(null);
  const [store, setStore] = useState<any>(null);
  const [sold, setSold] = useState(0);
  const [goalInput, setGoalInput] = useState("");

  const load = async () => {
    if (!user) return;
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0);
    const [{ data: ps }, { data: st }, { data: os }] = await Promise.all([
      supabase.from("products_services").select("id,name,sku,barcode,price,stock_qty,item_type").eq("user_id", user.id).eq("is_active", true).order("name").limit(1000),
      supabase.from("store_settings").select("id,store_name,storefront_config").eq("user_id", user.id).maybeSingle(),
      supabase.from("store_orders").select("total").eq("user_id", user.id).neq("status", "cancelado").gte("created_at", start.toISOString()),
    ]);
    setProducts(ps || []); setStore(st as any);
    setGoalInput(String((st?.storefront_config as any)?.monthly_goal || ""));
    setSold((os || []).reduce((s: number, o: any) => s + Number(o.total || 0), 0));
  };
  useEffect(() => { load(); }, [user]);

  const found = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return products.slice(0, 12);
    return products.filter((p) => [p.name, p.sku, p.barcode].some((v) => String(v || "").toLowerCase().includes(t))).slice(0, 12);
  }, [q, products]);

  const add = (p: any) => setCart((c) => {
    const ex = c.find((l) => l.p.id === p.id);
    if (p.item_type !== "service" && (ex?.qty || 0) + 1 > Number(p.stock_qty || 0)) { toast.error(`Sem estoque de "${p.name}"`); return c; }
    if (ex) return p.item_type === "service" ? c : c.map((l) => l.p.id === p.id ? { ...l, qty: l.qty + 1 } : l);
    return [...c, { p, qty: 1 }];
  });
  const setQty = (id: string, qty: number) => setCart((c) => c.flatMap((l) => l.p.id !== id ? [l] : qty <= 0 ? [] : [{ ...l, qty: Math.min(qty, l.p.item_type === "service" ? 1 : Number(l.p.stock_qty || 0)) }]));

  // Leitor de código de barras: Enter com código exato adiciona direto.
  const onEnter = () => {
    const t = q.trim().toLowerCase();
    const exact = products.find((p) => [p.barcode, p.sku].some((v) => String(v || "").toLowerCase() === t)) || (found.length === 1 ? found[0] : null);
    if (exact) { add(exact); setQ(""); }
  };

  const total = posTotal(cart.map((l) => ({ qty: l.qty, price: Number(l.p.price || 0) })), Number(discount || 0));
  const subtotal = posTotal(cart.map((l) => ({ qty: l.qty, price: Number(l.p.price || 0) })));
  const troco = method === "dinheiro" && paid ? change(total, Number(paid.replace(",", "."))) : null;

  const finish = async () => {
    if (!user || cart.length === 0) return toast.error("Adicione produtos ao caixa");
    if (method === "dinheiro" && paid && troco === null) return toast.error("Valor recebido menor que o total");
    setSaving(true);
    const order_no = "PDV" + String(Date.now()).slice(-6);
    const items = cart.map((l) => ({ id: l.p.id, name: l.p.name, qty: l.qty, unit_price: Number(l.p.price || 0) }));
    const { data, error } = await supabase.from("store_orders").insert({
      user_id: user.id, order_no, customer_name: customer.trim() || "Cliente balcão", customer_phone: phone.replace(/\D/g, "") || null,
      channel: "balcao", payment_method: method, payment_status: "pago", status: "entregue", shipping_method: "pickup",
      discount: subtotal - total, delivery_fee: 0, items, subtotal, total,
    }).select().single();
    setSaving(false);
    if (error) return toast.error(error.message.includes("Estoque") ? "Estoque insuficiente para algum item" : error.message);
    setReceipt({ ...data, paid: Number(paid.replace(",", ".")) || null, troco });
    setCart([]); setDiscount(""); setPaid(""); setCustomer(""); setPhone("");
    toast.success(`Venda ${order_no} registrada e estoque atualizado`);
    load();
  };

  const saveGoal = async () => {
    if (!user || !store?.id) return toast.error("Salve os Ajustes da Loja primeiro");
    const goal = Number(goalInput.replace(",", ".")) || 0;
    const { error } = await supabase.from("store_settings").update({ storefront_config: { ...((store.storefront_config as any) || {}), monthly_goal: goal } as any }).eq("user_id", user.id);
    if (error) return toast.error(error.message);
    toast.success("Meta salva"); load();
  };

  const receiptText = (r: any) => [`*${store?.store_name || "Recibo"}* — Venda ${r.order_no}`, new Date(r.created_at).toLocaleString("pt-BR"),
    ...r.items.map((i: any) => `${i.qty}x ${i.name} — ${brl(i.qty * i.unit_price)}`),
    Number(r.discount) > 0 ? `Desconto: -${brl(Number(r.discount))}` : "", `*Total: ${brl(Number(r.total))}*`,
    `Pagamento: ${METHODS.find((m) => m[0] === r.payment_method)?.[1]}`, r.troco != null ? `Troco: ${brl(r.troco)}` : "", "Obrigado pela preferência!"].filter(Boolean).join("\n");

  const goal = Number(store?.storefront_config?.monthly_goal || 0);
  const pct = goalProgress(sold, goal);

  return (
    <div className="space-y-4 max-w-6xl">
      <Card className="p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-2"><Target className="h-5 w-5 text-primary" /><div><p className="font-semibold">Meta do mês</p>
            <p className="text-sm text-muted-foreground">{brl(sold)} vendidos{goal > 0 ? ` de ${brl(goal)} (${pct}%)` : " — defina uma meta"}</p></div></div>
          <div className="flex gap-2"><Input className="w-36" placeholder="Ex.: 20000" value={goalInput} onChange={(e) => setGoalInput(e.target.value)} /><Button variant="outline" onClick={saveGoal}>Salvar meta</Button></div>
        </div>
        {goal > 0 && <div className="mt-3 h-3 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} /></div>}
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <Card className="p-4 space-y-3">
          <h2 className="text-xl font-bold">PDV Balcão</h2>
          <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input autoFocus className="pl-9" placeholder="Buscar por nome, SKU ou bipar código de barras + Enter" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onEnter()} /></div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {found.map((p) => (
              <button key={p.id} onClick={() => add(p)} className="text-left rounded-md border border-border p-3 hover:border-primary transition-colors">
                <p className="text-sm font-medium line-clamp-2">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.sku || "sem SKU"} · {p.item_type === "service" ? "serviço" : `estoque ${Number(p.stock_qty || 0)}`}</p>
                <p className="text-sm font-semibold text-primary mt-1">{brl(Number(p.price || 0))}</p>
              </button>
            ))}
            {found.length === 0 && <p className="text-sm text-muted-foreground">Nenhum produto encontrado.</p>}
          </div>
        </Card>

        <Card className="p-4 space-y-3 h-fit">
          <h3 className="font-semibold">Caixa</h3>
          {cart.length === 0 && <p className="text-sm text-muted-foreground">Nenhum item lançado.</p>}
          {cart.map((l) => (
            <div key={l.p.id} className="flex items-center gap-2 text-sm">
              <span className="flex-1 truncate">{l.p.name}</span>
              <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(l.p.id, l.qty - 1)}><Minus className="h-3 w-3" /></Button>
              <span className="w-6 text-center">{l.qty}</span>
              <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => setQty(l.p.id, l.qty + 1)}><Plus className="h-3 w-3" /></Button>
              <span className="w-20 text-right">{brl(l.qty * Number(l.p.price || 0))}</span>
              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setQty(l.p.id, 0)}><Trash2 className="h-3 w-3" /></Button>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-2">
            <div><Label>Cliente (opcional)</Label><Input value={customer} onChange={(e) => setCustomer(e.target.value)} /></div>
            <div><Label>WhatsApp (opcional)</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          </div>
          <div><Label>Desconto (R$)</Label><Input value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0" /></div>
          <div className="grid grid-cols-2 gap-2">{METHODS.map(([v, l]) => <Button key={v} type="button" variant={method === v ? "default" : "outline"} onClick={() => setMethod(v)}>{l}</Button>)}</div>
          {method === "dinheiro" && <div><Label>Valor recebido</Label><Input value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="Ex.: 100" />
            {paid && <p className={`text-sm mt-1 ${troco === null ? "text-destructive" : ""}`}>{troco === null ? "Valor menor que o total" : `Troco: ${brl(troco)}`}</p>}</div>}
          <div className="flex justify-between text-lg font-bold border-t border-border pt-2"><span>Total</span><span>{brl(total)}</span></div>
          <Button className="w-full" size="lg" disabled={saving || cart.length === 0} onClick={finish}>{saving ? "Registrando..." : "Finalizar venda"}</Button>
        </Card>
      </div>

      {receipt && (
        <Card className="p-4 space-y-3 max-w-md">
          <pre className="whitespace-pre-wrap text-sm">{receiptText(receipt).replace(/\*/g, "")}</pre>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => { const w = window.open("", "_blank"); if (w) { w.document.write(`<pre style="font-family:monospace">${receiptText(receipt).replace(/\*/g, "").replace(/</g, "&lt;")}</pre>`); w.print(); } }}><Printer className="h-4 w-4 mr-1" />Imprimir</Button>
            {receipt.customer_phone && <Button variant="outline" asChild><a target="_blank" rel="noreferrer" href={`https://wa.me/${receipt.customer_phone.length <= 11 ? "55" + receipt.customer_phone : receipt.customer_phone}?text=${encodeURIComponent(receiptText(receipt))}`}><MessageCircle className="h-4 w-4 mr-1" />Enviar no WhatsApp</a></Button>}
            <Button variant="ghost" onClick={() => setReceipt(null)}>Fechar</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
