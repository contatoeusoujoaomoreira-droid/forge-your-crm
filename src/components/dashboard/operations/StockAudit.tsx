import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Camera, CameraOff, CheckCircle2, ClipboardCheck, ScanBarcode, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { addAuditScan, auditDifference, findProductByCode, setAuditCount, type AuditLine, type AuditProduct } from "@/lib/stockAudit";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { auditLoss, auditReasonRequired } from "@/lib/stockAudit";

const number = (value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 4 });

type Detector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorConstructor = new (options?: { formats?: string[] }) => Detector;

export default function StockAudit({ products, onDone, onClose }: {
  products: AuditProduct[];
  onDone: () => void | Promise<void>;
  onClose: () => void;
}) {
  const [code, setCode] = useState("");
  const [lines, setLines] = useState<AuditLine[]>([]);
  const [lastScanned, setLastScanned] = useState("");
  const [note, setNote] = useState("");
  const [blind, setBlind] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const cameraRunning = useRef(false);
  const lastCameraScan = useRef({ code: "", at: 0 });

  const physicalProducts = useMemo(() => products.filter((p) => (p.item_type || "product") === "product"), [products]);
  const divergences = useMemo(() => lines.filter((line) => auditDifference(line) !== 0), [lines]);
  const units = lines.reduce((sum, line) => sum + line.counted, 0);

  const readCode = useCallback((rawCode: string) => {
    const result = findProductByCode(physicalProducts, rawCode);
    if (result.status === "not_found") {
      toast.error("Código não cadastrado. Cadastre o código de barras ou SKU no produto.");
      return false;
    }
    if (result.status === "ambiguous") {
      toast.error("Esse código está em mais de um produto. Corrija o cadastro antes de continuar.");
      return false;
    }
    setLines((current) => addAuditScan(current, result.product));
    setLastScanned(result.product.name);
    setCode("");
    return true;
  }, [physicalProducts]);

  const stopCamera = useCallback(() => {
    cameraRunning.current = false;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  }, []);

  useEffect(() => () => {
    cameraRunning.current = false;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const startCamera = async () => {
    const DetectorApi = (window as unknown as { BarcodeDetector?: DetectorConstructor }).BarcodeDetector;
    if (!DetectorApi) {
      toast.info("A leitura por câmera não está disponível neste navegador. Use um leitor USB ou digite o código.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error("O navegador não liberou acesso à câmera.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      cameraRunning.current = true;
      if (!videoRef.current) throw new Error("Vídeo indisponível");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      const detector = new DetectorApi({ formats: ["ean_13", "ean_8", "code_128", "code_39", "upc_a", "upc_e"] });
      const detect = async () => {
        if (!cameraRunning.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const value = codes[0]?.rawValue;
          const now = Date.now();
          if (value && (value !== lastCameraScan.current.code || now - lastCameraScan.current.at > 1500)) {
            lastCameraScan.current = { code: value, at: now };
            readCode(value);
          }
        } catch {
          // Um quadro ilegível não interrompe a próxima tentativa.
        }
        if (cameraRunning.current) frameRef.current = requestAnimationFrame(detect);
      };
      void detect();
    } catch {
      stopCamera();
      toast.error("Não foi possível abrir a câmera. Autorize o acesso no navegador ou use um leitor USB.");
    }
  };

  const save = async () => {
    if (!lines.length) return;
    if (auditReasonRequired(lines) && !note.trim()) return toast.error("Informe o motivo da divergência.");
    setSaving(true);
    const payload = lines.map((line) => ({ product_id: line.product.id, expected: line.expected, counted: line.counted }));
    const { data, error } = await supabase.rpc("apply_stock_inventory", { _items: payload, _note: note.trim() || null });
    setSaving(false);
    if (error) {
      setConfirmOpen(false);
      toast.error(error.message);
      return;
    }
    const adjusted = Number((data as { adjusted?: number } | null)?.adjusted || 0);
    toast.success(adjusted ? `Auditoria concluída: ${adjusted} produto(s) ajustado(s).` : "Contagem concluída: nenhuma divergência encontrada.");
    setConfirmOpen(false);
    setLines([]);
    setLastScanned("");
    await onDone();
    onClose();
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2"><ScanBarcode className="h-5 w-5 text-primary" />Auditoria por código de barras</h3>
            <p className="text-sm text-muted-foreground mt-1">Bipe os itens físicos, confira as diferenças e só depois atualize o sistema.</p>
          </div>
          <Button variant="outline" onClick={onClose}>Voltar ao estoque</Button>
        </div>
        <div className="grid gap-2 sm:grid-cols-3 text-sm">
          <div className="rounded-md border border-border p-3"><b>1. Conte</b><p className="text-muted-foreground">Cada bipe soma 1 unidade.</p></div>
          <div className="rounded-md border border-border p-3"><b>2. Revise</b><p className="text-muted-foreground">Corrija a quantidade se precisar.</p></div>
          <div className="rounded-md border border-border p-3"><b>3. Confirme</b><p className="text-muted-foreground">Só os itens contados mudam.</p></div>
        </div>
        <Label className="flex items-center gap-2"><Switch checked={blind} onCheckedChange={setBlind}/>Contagem cega</Label>
        <div className="space-y-2">
          <Label htmlFor="audit-code">Leitor USB, código de barras ou SKU</Label>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              id="audit-code"
              autoFocus
              value={code}
              onChange={(event) => setCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  readCode(code);
                }
              }}
              placeholder="Bipe o código e pressione Enter"
              className="text-base"
            />
            <Button type="button" variant="outline" onClick={cameraActive ? stopCamera : startCamera} className="shrink-0">
              {cameraActive ? <CameraOff className="h-4 w-4 mr-2" /> : <Camera className="h-4 w-4 mr-2" />}
              {cameraActive ? "Desligar câmera" : "Usar câmera"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Leitor USB funciona como teclado: deixe este campo selecionado. A câmera depende de navegador compatível.</p>
        </div>
        <video ref={videoRef} muted playsInline className={`${cameraActive ? "block" : "hidden"} w-full max-h-72 rounded-md border border-border bg-muted object-cover`} />
        {lastScanned && <p className="text-sm text-primary flex items-center gap-2"><CheckCircle2 className="h-4 w-4" />Último item contado: <b>{lastScanned}</b></p>}
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        <Card className="p-3 sm:p-4"><p className="text-xs text-muted-foreground">Produtos contados</p><p className="text-xl font-bold">{lines.length}</p></Card>
        <Card className="p-3 sm:p-4"><p className="text-xs text-muted-foreground">Unidades contadas</p><p className="text-xl font-bold">{number(units)}</p></Card>
        <Card className="p-3 sm:p-4"><p className="text-xs text-muted-foreground">Com divergência</p><p className={`text-xl font-bold ${divergences.length ? "text-destructive" : ""}`}>{divergences.length}</p></Card>
        <Card className="p-3 sm:p-4"><p className="text-xs text-muted-foreground">Perda a custo registrado</p><p className="text-xl font-bold">{blind?"—":auditLoss(lines).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}</p></Card>
      </div>

      <Card className="overflow-hidden">
        {lines.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <ClipboardCheck className="h-10 w-10 mx-auto mb-3 opacity-60" />
            <p className="font-medium text-foreground">Nenhum item bipado ainda</p>
            <p className="text-sm mt-1">Os produtos não contados não serão alterados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[680px]">
              <thead className="border-b border-border text-xs text-muted-foreground"><tr><th className="text-left p-3">Produto</th><th className="text-right p-3">No sistema</th><th className="text-right p-3">Contado</th><th className="text-right p-3">Diferença</th><th className="p-3"><span className="sr-only">Remover</span></th></tr></thead>
              <tbody>
                {lines.map((line) => {
                  const difference = auditDifference(line);
                  return (
                    <tr key={line.product.id} className="border-b border-border/50 last:border-0">
                      <td className="p-3"><p className="font-medium">{line.product.name}</p><p className="text-xs text-muted-foreground">{line.product.barcode || line.product.sku || "Sem código"}</p></td>
                      <td className="p-3 text-right">{blind?"—":number(line.expected)} {line.product.unit || "un"}</td>
                      <td className="p-3"><Input aria-label={`Quantidade contada de ${line.product.name}`} type="number" min={0} step="any" value={line.counted} onChange={(event) => setLines((current) => setAuditCount(current, line.product.id, Number(event.target.value)))} className="w-28 ml-auto text-right" /></td>
                      <td className="p-3 text-right"><Badge variant="outline" className={difference === 0 ? "text-muted-foreground" : difference > 0 ? "text-primary" : "text-destructive"}>{blind?"—":`${difference>0?"+":""}${number(difference)}`}</Badge></td>
                      <td className="p-3 text-right"><Button variant="ghost" size="icon" aria-label={`Remover ${line.product.name} da contagem`} onClick={() => setLines((current) => current.filter((item) => item.product.id !== line.product.id))}><Trash2 className="h-4 w-4" /></Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {lines.length > 0 && <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="w-full sm:max-w-md"><Label htmlFor="audit-note">Motivo da divergência</Label><Input id="audit-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={300} placeholder="Ex.: Avaria, furto ou erro de contagem" /></div>
        <Button size="lg" onClick={() => setConfirmOpen(true)}><ClipboardCheck className="h-4 w-4 mr-2" />Revisar e concluir</Button>
      </div>}

      <Dialog open={confirmOpen} onOpenChange={(open) => !saving && setConfirmOpen(open)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Confirmar auditoria de estoque</DialogTitle><DialogDescription>Os saldos abaixo serão atualizados e cada ajuste ficará no histórico.</DialogDescription></DialogHeader>
          {divergences.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma divergência encontrada. Nenhum saldo será alterado.</p> : (
            <div className="max-h-72 overflow-y-auto divide-y divide-border">
              {divergences.map((line) => <div key={line.product.id} className="py-2 flex items-center justify-between gap-3 text-sm"><span>{line.product.name}</span><span className="shrink-0">{number(line.expected)} → <b>{number(line.counted)}</b></span></div>)}
            </div>
          )}
          <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0" />Se uma venda ou movimentação tiver alterado algum item durante a contagem, o sistema cancela a gravação para você revisar. Nenhum item é salvo pela metade.</div>
          <DialogFooter><Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={saving}>Voltar</Button><Button onClick={save} disabled={saving}>{saving ? "Salvando..." : divergences.length ? "Confirmar e atualizar" : "Concluir contagem"}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
