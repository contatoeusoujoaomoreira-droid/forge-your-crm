import { useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { Button } from "@/components/ui/button";

const DEVICES = [
  { id: "mobile", label: "Celular", icon: Smartphone, width: 375, height: 700 },
  { id: "tablet", label: "Tablet", icon: Tablet, width: 768, height: 900 },
  { id: "desktop", label: "Computador", icon: Monitor, width: 1280, height: 800 },
] as const;

/** Mostra a loja publicada como aparece em cada aparelho. Salve antes para ver as mudanças. */
const StoreDevicePreview = ({ url }: { url: string }) => {
  const [device, setDevice] = useState<(typeof DEVICES)[number]["id"]>("mobile");
  const [key, setKey] = useState(0);
  const d = DEVICES.find((x) => x.id === device)!;
  const scale = Math.min(1, 640 / d.width);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {DEVICES.map((x) => (
          <Button key={x.id} type="button" size="sm" variant={device === x.id ? "default" : "outline"} onClick={() => setDevice(x.id)}>
            <x.icon className="h-4 w-4 mr-1" />{x.label}
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" onClick={() => setKey((k) => k + 1)}>Atualizar</Button>
        <span className="text-xs text-muted-foreground">Salve a loja para ver as mudanças aqui.</span>
      </div>
      <div className="rounded-xl border border-border bg-muted/40 p-3 flex justify-center overflow-hidden" style={{ height: d.height * scale + 24 }}>
        <div style={{ width: d.width * scale, height: d.height * scale }}>
          <iframe key={key} title={`Loja no ${d.label}`} src={url} className="rounded-lg border border-border bg-background origin-top-left"
            style={{ width: d.width, height: d.height, transform: `scale(${scale})` }} />
        </div>
      </div>
    </div>
  );
};

export default StoreDevicePreview;
