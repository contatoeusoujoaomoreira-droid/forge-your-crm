import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2, Plus } from "lucide-react";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Promoção por quantidade e frete ficam na configuração da loja (salvas pelo botão Salvar); cupons ficam numa lista própria e privada. */
export default function StorePromotions({ config, setConfig }: { config: any; setConfig: (key: string, value: any) => void }) {
  const { user } = useAuth();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [form, setForm] = useState({ code: "", discount_type: "percent", discount_value: "", min_order: "", max_uses: "", expires_at: "" });
  const promo = config?.promo || {};
  const ship = config?.shipping || {};
  const zones: { name: string; fee: number }[] = ship.zones || [];
  const setShip = (v: any) => setConfig("shipping", { ...ship, ...v });

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("store_coupons").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setCoupons(data || []);
  };
  useEffect(() => { void load(); }, [user?.id]);

  const addCoupon = async () => {
    if (!user) return;
    const code = form.code.trim().toUpperCase().replace(/\s+/g, "");
    const value = Number(form.discount_value);
    if (!/^[A-Z0-9_-]{3,40}$/.test(code)) return toast.error("Use de 3 a 40 letras ou números no código.");
    if (!(value > 0) || (form.discount_type === "percent" && value > 100)) return toast.error("Informe um desconto válido.");
    const { error } = await supabase.from("store_coupons").insert({
      user_id: user.id, code, discount_type: form.discount_type, discount_value: value,
      min_order: Math.max(0, Number(form.min_order) || 0), max_uses: form.max_uses ? Math.max(1, Math.floor(Number(form.max_uses))) : null,
      expires_at: form.expires_at ? new Date(form.expires_at + "T23:59:59").toISOString() : null,
    });
    if (error) return toast.error(error.code === "23505" ? "Já existe um cupom com esse código." : "Não foi possível criar o cupom.");
    toast.success("Cupom criado!");
    setForm({ code: "", discount_type: "percent", discount_value: "", min_order: "", max_uses: "", expires_at: "" });
    void load();
  };
  const toggle = async (c: any) => { await supabase.from("store_coupons").update({ is_active: !c.is_active }).eq("id", c.id); void load(); };
  const remove = async (c: any) => { await supabase.from("store_coupons").delete().eq("id", c.id); void load(); };

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <h3 className="font-semibold">Cupons de desconto</h3>
        <p className="text-xs text-muted-foreground">O cliente digita o código no carrinho. Os cupons são salvos na hora.</p>
        <div className="grid gap-2 md:grid-cols-3">
          <div><Label>Código</Label><Input value={form.code} placeholder="BEMVINDO10" onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} maxLength={40} /></div>
          <div><Label>Tipo</Label><select className="h-10 w-full px-3 rounded-md bg-background border border-input text-sm" value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}><option value="percent">Porcentagem (%)</option><option value="fixed">Valor fixo (R$)</option></select></div>
          <div><Label>Desconto</Label><Input type="number" min={0} value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })} /></div>
          <div><Label>Compra mínima (R$)</Label><Input type="number" min={0} value={form.min_order} onChange={e => setForm({ ...form, min_order: e.target.value })} /></div>
          <div><Label>Limite de usos (vazio = sem limite)</Label><Input type="number" min={1} value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })} /></div>
          <div><Label>Válido até</Label><Input type="date" value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })} /></div>
        </div>
        <Button onClick={addCoupon}><Plus className="h-4 w-4 mr-1" />Criar cupom</Button>
        <div className="space-y-2">
          {coupons.map(c => (
            <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-md border border-border p-2 text-sm">
              <span className="font-mono font-semibold">{c.code}</span>
              <span>{c.discount_type === "percent" ? `${Number(c.discount_value)}%` : brl(Number(c.discount_value))}</span>
              {Number(c.min_order) > 0 && <span className="text-muted-foreground">mín. {brl(Number(c.min_order))}</span>}
              <span className="text-muted-foreground">usos {c.used_count}{c.max_uses ? `/${c.max_uses}` : ""}</span>
              {c.expires_at && <span className="text-muted-foreground">até {new Date(c.expires_at).toLocaleDateString("pt-BR")}</span>}
              <div className="ml-auto flex items-center gap-2"><Switch checked={c.is_active} onCheckedChange={() => toggle(c)} /><Button size="icon" variant="ghost" aria-label="Excluir cupom" onClick={() => remove(c)}><Trash2 className="h-4 w-4" /></Button></div>
            </div>
          ))}
          {!coupons.length && <p className="text-sm text-muted-foreground">Nenhum cupom criado ainda.</p>}
        </div>
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2"><Switch checked={!!promo.enabled} onCheckedChange={v => setConfig("promo", { ...promo, enabled: v })} /><h3 className="font-semibold">Promoção por quantidade (leve mais, pague menos)</h3></div>
        <div className="grid gap-2 md:grid-cols-2">
          <div><Label>A partir de quantos itens no carrinho</Label><Input type="number" min={1} value={promo.min_qty ?? ""} onChange={e => setConfig("promo", { ...promo, min_qty: Math.max(1, Math.floor(Number(e.target.value)) || 1) })} /></div>
          <div><Label>Desconto (%)</Label><Input type="number" min={0} max={100} value={promo.percent ?? ""} onChange={e => setConfig("promo", { ...promo, percent: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })} /></div>
        </div>
        <p className="text-xs text-muted-foreground">Exemplo: 3 itens ou mais = 10% de desconto. Pode ser usado junto com cupom.</p>
      </Card>

      <Card className="p-4 space-y-3">
        <h3 className="font-semibold">Frete e entrega</h3>
        <div className="flex items-center gap-2"><Switch checked={!!ship.pickup} onCheckedChange={v => setShip({ pickup: v })} /><Label>Permitir "Retirar na loja" (grátis)</Label></div>
        <div><Label>Frete grátis para compras acima de (R$) — 0 desliga</Label><Input type="number" min={0} value={ship.free_above ?? 0} onChange={e => setShip({ free_above: Math.max(0, Number(e.target.value) || 0) })} /></div>
        <Label>Frete por região/cidade (se vazio, usa a taxa de entrega única da aba "Pagamento e entrega")</Label>
        {zones.map((z, i) => (
          <div key={i} className="flex gap-2">
            <Input placeholder="Ex.: Centro, Zona Sul, Campinas" value={z.name} maxLength={60} onChange={e => setShip({ zones: zones.map((x, j) => j === i ? { ...x, name: e.target.value } : x) })} />
            <Input type="number" min={0} className="w-32" value={z.fee} onChange={e => setShip({ zones: zones.map((x, j) => j === i ? { ...x, fee: Math.max(0, Number(e.target.value) || 0) } : x) })} />
            <Button size="icon" variant="ghost" aria-label="Remover região" onClick={() => setShip({ zones: zones.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
        <Button variant="outline" onClick={() => setShip({ zones: [...zones, { name: "", fee: 0 }] })}><Plus className="h-4 w-4 mr-1" />Adicionar região</Button>
        <p className="text-xs text-muted-foreground">Promoção e frete são salvos ao clicar em "Salvar loja" no topo.</p>
      </Card>
    </div>
  );
}
