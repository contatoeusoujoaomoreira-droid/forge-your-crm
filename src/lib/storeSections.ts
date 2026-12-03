export type HomeSection = { id: string; type: 'products'|'category'|'brands'|'banners'; title: string; enabled: boolean; category?: string; product_ids?: string[]; limit?: number; presentation?: 'grid'|'rail'|'editorial'; banners?: { image: string; title: string; category?: string; href?: string; starts_at?: string; ends_at?: string }[] };
export function homeSections(config: any): HomeSection[] { return Array.isArray(config?.home_sections) ? config.home_sections : config?.theme_id ? defaultThemeSections({layout:config.layout||'grid',segments:config.font_style==='serif'||config.image_ratio==='portrait'?['moda']:[],title:config.catalog_title||'Nossa seleção'}) : []; }
export function safeStoreLink(value: unknown): string | undefined {
  if(typeof value!=='string'||!value.trim())return undefined;
  const v=value.trim(); if(v.startsWith('/')&&!v.startsWith('//')&&!v.includes('\\'))return v;
  try {const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:undefined;}catch{return undefined;}
}
export function campaignActive(b: {starts_at?:string;ends_at?:string}, now=Date.now()) { return (!b.starts_at || (Number.isFinite(Date.parse(b.starts_at))&&Date.parse(b.starts_at)<=now)) && (!b.ends_at || (Number.isFinite(Date.parse(b.ends_at))&&Date.parse(b.ends_at)>now)); }
export function sectionProducts(s: HomeSection, products: any[]) {const n=Math.max(1,Math.min(24,Number(s.limit)||8));return products.filter(p=>(!s.category||p.category===s.category||String(p.category).startsWith(s.category+' / '))&&(!s.product_ids?.length||s.product_ids.includes(p.id))).slice(0,n);}
export function defaultThemeSections(t: {layout:string;segments:string[];title:string}):HomeSection[] {
  const editorial=t.segments.some(s=>['moda','casa','joias','beleza'].includes(s));
  return [{id:'categories',type:'banners',title:editorial?'Explore as coleções':'Departamentos',enabled:true,banners:[]},
  ...(t.layout==='list'?[{id:'brands',type:'brands' as const,title:'Nossas marcas',enabled:true}]:[]),
  {id:'selection',type:'products',title:t.title,enabled:true,limit:t.layout==='list'?12:8,presentation:editorial?'editorial':t.layout==='compact'?'rail':'grid'}];
}
