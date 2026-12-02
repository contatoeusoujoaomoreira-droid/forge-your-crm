import { useState } from 'react';
import { Search, Eye, Check, Palette, Undo2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { STORE_SEGMENTS, STORE_THEMES, applyStoreTheme, appearanceSnapshot, restoreAppearance, type StoreTheme } from '@/lib/storeThemes';
import { storeThemeStyle } from '@/lib/storeAppearance';
import StoreThemePreview from '@/components/store/StoreThemePreview';
import { toast } from 'sonner';

function ThemeThumbnail({theme,store,products}:{theme:StoreTheme;store:any;products:any[]}) {
  const appearance=storeThemeStyle(applyStoreTheme(store,theme));
  const images=products.filter(p=>p.images?.[0]).slice(0,4);
  return <div className={`h-48 overflow-hidden bg-background text-foreground border-b border-border ${appearance.className}`} style={appearance.style as React.CSSProperties} aria-hidden="true">
    <div className="h-3 bg-primary" />
    <div className={`flex items-center gap-2 px-4 py-3 ${theme.header==='centered'?'justify-center':''}`}>
      {store.logo_url&&<img src={store.logo_url} alt="" className="h-6 w-6 object-contain" />}
      <p className="text-xs font-bold truncate">{theme.name}</p>
      {theme.header!=='centered'&&<div className="ml-auto h-3 w-14 bg-muted rounded-sm" />}
    </div>
    {store.banner_url ? <img src={store.banner_url} alt="" className="w-full h-14 object-cover" /> : <div className="mx-4 py-2 border-y border-border"><p className="text-sm font-semibold truncate">{theme.title}</p></div>}
    <div className={`p-3 ${theme.layout==='list'?'space-y-2':'grid grid-cols-4 gap-2'}`}>
      {(images.length?images:[null,null,null,null]).map((p,i)=><div key={i} className={theme.layout==='list'?'flex items-center gap-2':'space-y-1'}>
        <div className={`bg-muted flex items-center justify-center ${theme.layout==='list'?'h-8 w-8':theme.image==='portrait'?'aspect-[3/4]':'aspect-square'}`}>
          {p?<img src={p.images[0]} alt="" className="w-full h-full object-contain" />:<Package className="h-4 w-4 text-muted-foreground" />}
        </div><div className="h-1.5 w-8 bg-primary/60 rounded-sm" />
      </div>)}
    </div>
  </div>;
}

export default function StoreThemesGallery({store,products,onChange}:{store:any;products:any[];onChange:(store:any)=>void}) {
  const [query,setQuery]=useState('');
  const [segment,setSegment]=useState('');
  const [layout,setLayout]=useState('');
  const [preview,setPreview]=useState<StoreTheme|null>(null);
  const [previous,setPrevious]=useState<ReturnType<typeof appearanceSnapshot>|null>(null);
  const filtered=STORE_THEMES.filter(t=>(!segment||t.segments.includes(segment))&&(!layout||t.layout===layout)&&(!query||`${t.name} ${t.segments.map(id=>STORE_SEGMENTS.find(s=>s[0]===id)?.[1]).join(' ')}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())));
  const selected=STORE_THEMES.find(t=>t.id===store.storefront_config?.theme_id);
  const apply=(t:StoreTheme)=>{
    setPrevious(appearanceSnapshot(store));onChange(applyStoreTheme(store,t));setPreview(null);
    toast.success(`${t.name} selecionado. Clique em Salvar loja para publicar as alterações.`);
  };
  return <div className="py-5 space-y-5">
    <div className="flex flex-wrap justify-between gap-3 items-start"><div><h3 className="text-xl font-bold flex items-center gap-2"><Palette className="h-5 w-5 text-primary" />Temas para sua loja</h3><p className="text-sm text-muted-foreground mt-1">{STORE_THEMES.length} temas próprios · {STORE_SEGMENTS.length} segmentos</p></div>
      {previous&&<Button variant="outline" onClick={()=>{onChange(restoreAppearance(store,previous));setPrevious(null);toast.success('Aparência anterior restaurada. Salve para publicar.');}}><Undo2 className="h-4 w-4 mr-2" />Desfazer seleção</Button>}
    </div>
    {selected&&<p className="text-sm flex items-center gap-2"><Check className="h-4 w-4 text-primary" />Tema selecionado: <strong>{selected.name}</strong></p>}
    <div className="flex flex-wrap gap-3"><div className="relative flex-1 min-w-[200px]"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Buscar tema" placeholder="Buscar tema ou segmento" value={query} onChange={e=>setQuery(e.target.value)} className="pl-9" /></div>
      <select aria-label="Segmento do tema" className="h-10 rounded-md border border-input bg-background text-foreground px-3 text-sm max-w-full" value={segment} onChange={e=>setSegment(e.target.value)}><option value="">Todos os segmentos</option>{STORE_SEGMENTS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
      <select aria-label="Modelo do tema" className="h-10 rounded-md border border-input bg-background text-foreground px-3 text-sm" value={layout} onChange={e=>setLayout(e.target.value)}><option value="">Todos os modelos</option><option value="grid">Vitrine</option><option value="list">Atacado / Lista</option><option value="compact">Express</option></select>
    </div>
    <p className="text-xs text-muted-foreground">{filtered.length} temas encontrados</p>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(t=><article key={t.id} className={`overflow-hidden rounded-lg border bg-card ${selected?.id===t.id?'border-primary':'border-border'}`}>
      <ThemeThumbnail theme={t} store={store} products={products} />
      <div className="p-4 space-y-3"><div><h4 className="font-semibold">{t.name}</h4><p className="text-xs text-muted-foreground min-h-8 mt-1">{t.segments.map(id=>STORE_SEGMENTS.find(s=>s[0]===id)?.[1]).join(' · ')}</p></div>
        <p className="text-xs text-muted-foreground">{t.layout==='list'?'Lista com SKU':t.layout==='compact'?'Catálogo compacto':'Vitrine'} · {t.tone==='dark'?'Escuro':'Claro'} · {t.header==='centered'?'Marca centralizada':t.header==='minimal'?'Cabeçalho discreto':'Busca em destaque'}</p>
        <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={()=>setPreview(t)}><Eye className="h-4 w-4 mr-1" />Demonstração</Button><Button size="sm" onClick={()=>apply(t)}><Check className="h-4 w-4 mr-1" />Selecionar</Button></div>
      </div>
    </article>)}</div>
    {!filtered.length&&<div className="text-center py-10"><p className="text-muted-foreground">Nenhum tema encontrado.</p><Button variant="link" onClick={()=>{setQuery('');setSegment('');setLayout('');}}>Limpar filtros</Button></div>}
    <Dialog open={!!preview} onOpenChange={open=>{if(!open)setPreview(null);}}><DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto"><DialogHeader><DialogTitle>{preview?.name}</DialogTitle><DialogDescription>Demonstração com seus produtos e imagens. A seleção preserva pedidos, estoque, pagamentos, domínio e conteúdo da loja.</DialogDescription></DialogHeader>
      {preview&&<><StoreThemePreview store={applyStoreTheme(store,preview)} products={products} /><Button className="w-full" onClick={()=>apply(preview)}><Check className="h-4 w-4 mr-2" />Selecionar {preview.name}</Button></>}
    </DialogContent></Dialog>
  </div>;
}