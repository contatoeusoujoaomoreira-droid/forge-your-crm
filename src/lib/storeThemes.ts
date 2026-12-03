import { defaultThemeSections } from './storeSections';
export const STORE_SEGMENTS = [
  ['atacado','Distribuidoras e Atacado'], ['limpeza','Limpeza e Higiene'],
  ['moda','Moda e Acessórios'], ['beleza','Cosméticos, Saúde e Beleza'],
  ['games','Eletrônicos e Games'], ['calcados','Bolsas e Sapatos'],
  ['casa','Casa, Móveis e Decoração'], ['infantil','Infantil e Brinquedos'],
  ['fitness','Esporte, Fitness e Suplementos'], ['auto','Peças e Acessórios Automotivos'],
  ['mercado','Alimentos e Mercado'], ['tecnologia','Informática e Tecnologia'],
  ['pet','Petshop'], ['papelaria','Papelaria e Artesanato'], ['joias','Joias'],
  ['construcao','Ferramentas e Construção'], ['bebidas','Bebidas'],
  ['presentes','Presentes, Flores e Datas Especiais'], ['otica','Ótica'],
  ['camping','Camping, Pesca e Lazer'], ['musica','Música e Entretenimento'],
  ['adulto','Sexshop'], ['tabacaria','Tabacaria'],
] as const;

export type StoreTheme = {
  id:string; name:string; segments:string[]; palette:string; title:string;
  tone:'light'|'dark'; layout:'grid'|'list'|'compact';
  header:'classic'|'centered'|'minimal'; image:'square'|'portrait'|'landscape';
  font:'sans'|'serif'; desktop:string; mobile:string; banner:'contained'|'full';
};
const theme = (id:string,name:string,segments:string[],palette:string,title:string,options:Partial<StoreTheme> = {}):StoreTheme => ({
  id,name,segments,palette,title,tone:'light',layout:'grid',header:'classic',
  image:'square',font:'sans',desktop:'4',mobile:'2',banner:'contained',...options,
});
export const STORE_THEMES = [
  theme('volume','Volume B2B',['atacado','limpeza','construcao'],'leaf','Catálogo para o seu negócio',{layout:'list'}),
  theme('distribui','Distribui Express',['atacado','mercado','limpeza'],'ocean','Abasteça sua empresa',{layout:'compact',desktop:'5',mobile:'3'}),
  theme('higiene','Higiene Essencial',['limpeza','beleza'],'teal','Cuidado em cada detalhe'),
  theme('atelier','Ateliê',['moda','calcados'],'rose','Nossa coleção',{header:'centered',image:'portrait',font:'serif',desktop:'3',banner:'full'}),
  theme('urbana','Urbana',['moda','calcados'],'coral','Escolhas que fazem seu estilo',{tone:'dark',header:'minimal',image:'portrait',banner:'full'}),
  theme('botanica','Botânica',['beleza'],'leaf','Sua rotina de cuidado',{header:'centered',font:'serif',desktop:'3'}),
  theme('glow','Glow Beauty',['beleza','joias'],'rose','Beleza em destaque',{image:'portrait',header:'minimal',banner:'full'}),
  theme('circuito','Circuito',['games','tecnologia'],'ocean','Tecnologia para o seu dia',{tone:'dark'}),
  theme('pixel','Pixel Store',['games','tecnologia'],'lime','Seu próximo upgrade',{tone:'dark',layout:'compact',desktop:'5',mobile:'3',header:'minimal'}),
  theme('passo','Passo',['calcados','moda'],'coral','Encontre seu próximo favorito',{image:'landscape',desktop:'3'}),
  theme('habitar','Habitar',['casa'],'teal','Sua casa, seu jeito',{font:'serif',header:'centered',image:'landscape',desktop:'3',banner:'full'}),
  theme('forma','Forma Casa',['casa','presentes'],'ocean','Design para viver bem',{header:'minimal',desktop:'3',image:'portrait'}),
  theme('brinca','Brinca',['infantil','papelaria'],'coral','Pequenas grandes descobertas'),
  theme('impulso','Impulso',['fitness','camping'],'lime','Supere seus limites',{tone:'dark',header:'minimal',banner:'full'}),
  theme('performance','Performance',['fitness'],'ocean','Seu treino começa aqui',{layout:'compact',desktop:'5',mobile:'3'}),
  theme('torque','Torque',['auto','construcao'],'coral','Encontre a peça certa',{layout:'list',tone:'dark'}),
  theme('peca','Peça Certa',['auto','construcao'],'ocean','Peças e ferramentas',{layout:'list'}),
  theme('despensa','Despensa',['mercado','bebidas'],'leaf','Sua despensa completa',{layout:'compact',desktop:'5',mobile:'3'}),
  theme('emporio','Empório',['mercado','bebidas'],'coral','Sabores selecionados',{font:'serif',header:'centered',desktop:'3',banner:'full'}),
  theme('amigo','Meu Amigo Pet',['pet'],'teal','Tudo para o seu melhor amigo'),
  theme('traco','Traço',['papelaria','presentes'],'rose','Dê vida às suas ideias',{header:'minimal'}),
  theme('lapidar','Lapidar',['joias','otica'],'gold','Detalhes que marcam',{header:'centered',font:'serif',image:'portrait',desktop:'3',banner:'full'}),
  theme('obra','Obra Pronta',['construcao','atacado'],'gold','Da ferramenta ao acabamento',{layout:'list'}),
  theme('adega','Adega Seleção',['bebidas'],'rose','Descubra novos sabores',{tone:'dark',font:'serif',header:'centered',image:'portrait',desktop:'3'}),
  theme('afeto','Afeto',['presentes','casa'],'rose','Presentes com significado',{header:'centered',font:'serif',desktop:'3'}),
  theme('foco','Foco Ótica',['otica'],'ocean','Uma nova perspectiva',{header:'minimal',image:'landscape',desktop:'3'}),
  theme('trilha','Trilha',['camping','fitness'],'leaf','Prepare sua próxima aventura',{tone:'dark',banner:'full',image:'landscape',desktop:'3'}),
  theme('acorde','Acorde',['musica'],'gold','Encontre seu som',{tone:'dark',header:'minimal',desktop:'3'}),
  theme('intima','Íntima',['adulto'],'rose','Seleção de produtos',{header:'minimal',desktop:'3'}),
  theme('tabaco','Seleção Tabacaria',['tabacaria'],'teal','Seu catálogo especializado',{tone:'dark',layout:'compact',desktop:'5'}),
];

const APPEARANCE_KEYS = ['theme_id','palette','layout','header_layout','image_ratio','font_style','desktop_columns','mobile_columns','banner_width','show_benefits','show_categories','catalog_title','home_sections'] as const;
export function updateStoreConfig(store:any,key:string,value:unknown) {
  return {...store,storefront_config:{...store.storefront_config,[key]:value}};
}
export function appearanceSnapshot(store:any) {
  return {primary_color:store.primary_color,store_theme:store.store_theme,store_bg_color:store.store_bg_color,
    config:Object.fromEntries(APPEARANCE_KEYS.map(k=>[k,store.storefront_config?.[k]]))};
}
export function restoreAppearance(store:any,snapshot:ReturnType<typeof appearanceSnapshot>) {
  return {...store,primary_color:snapshot.primary_color,store_theme:snapshot.store_theme,store_bg_color:snapshot.store_bg_color,
    storefront_config:{...store.storefront_config,...snapshot.config}};
}
export function applyStoreTheme(store:any,t:StoreTheme) {
  return {...store,primary_color:null,store_theme:t.tone,storefront_config:{...store.storefront_config,
    theme_id:t.id,palette:t.palette,layout:t.layout,header_layout:t.header,image_ratio:t.image,font_style:t.font,
    desktop_columns:t.desktop,mobile_columns:t.mobile,banner_width:t.banner,show_benefits:true,show_categories:true,catalog_title:t.title,
    home_sections:store.storefront_config?.home_sections ?? defaultThemeSections(t)}};
}
export function storeCatalogClasses(config:any = {}) {
  if(config.layout==='list') return {main:'gap-3 grid-cols-1 lg:grid-cols-2',card:'flex flex-row',img:'w-24 h-24 sm:w-28 sm:h-28'};
  const mobile = config.mobile_columns==='3' ? 'grid-cols-3' : 'grid-cols-2';
  const desktop = config.desktop_columns==='3' ? 'lg:grid-cols-3' : config.desktop_columns==='5' ? 'lg:grid-cols-5' : 'lg:grid-cols-4';
  return {main:`${config.layout==='compact'?'gap-2':'gap-4'} ${mobile} ${desktop}`,card:'flex flex-col',
    img:config.image_ratio==='portrait'?'aspect-[3/4]':config.image_ratio==='landscape'?'aspect-[4/3]':'aspect-square'};
}