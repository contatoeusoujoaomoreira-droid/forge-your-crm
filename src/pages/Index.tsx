import { MessageCircle, Store, Bot, CreditCard, ShoppingBag, Wallet, Workflow, Users, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import OmniBrand from "@/components/OmniBrand";
import ThemeToggle from "@/components/ThemeToggle";
import { Link } from "react-router-dom";

const WHATSAPP_URL = `https://wa.me/5549998372865?text=${encodeURIComponent("Olá! Quero conhecer o Omni Builder CRM para minha empresa.")}`;

const features = [
  { icon: Users, title: "CRM completo", text: "Funil de vendas, base de clientes e histórico de cada contato em um só lugar." },
  { icon: Bot, title: "IA de atendimento e vendas", text: "Agentes de IA que respondem no WhatsApp, tiram dúvidas e fecham pedidos." },
  { icon: Store, title: "Loja virtual", text: "Catálogo com variações, estoque e pedidos direto pelo celular do cliente." },
  { icon: CreditCard, title: "Pagamentos integrados", text: "Pix e cartão com link de pagamento enviado pela loja ou pela IA." },
  { icon: ShoppingBag, title: "PDV", text: "Vendas no balcão com caixa, comprovante e baixa automática no estoque." },
  { icon: Wallet, title: "Finanças", text: "Caixa, contas a pagar, DRE e relatórios de vendas por período." },
  { icon: Workflow, title: "Automações", text: "Recuperação de carrinho, mensagens de pedido e reengajamento de clientes." },
  { icon: MessageCircle, title: "WhatsApp integrado", text: "Inbox de atendimento com toda a equipe conectada ao mesmo número." },
];

const audiences = [
  "Empresas que querem vender online com loja virtual e pagamentos",
  "Empresários que precisam de CRM com IA atendendo no WhatsApp",
  "Distribuidoras, atacados e varejos com PDV, estoque e finanças",
  "Negócios que querem automatizar vendas e o pós-venda",
];

const WhatsButton = ({ label, size = "lg" }: { label: string; size?: "lg" | "sm" }) => (
  <Button asChild size={size} className={size === "lg" ? "h-12 px-8 text-base gap-2" : "gap-2"}>
    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-5 w-5" />{label}</a>
  </Button>
);

const Index = () => (
  <div className="min-h-screen bg-background text-foreground">
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-3">
        <a href="/" aria-label="Omni Builder CRM" className="shrink-0"><OmniBrand className="text-sm sm:text-base" /></a>
        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#recursos" className="hover:text-foreground">Recursos</a>
          <a href="#para-quem" className="hover:text-foreground">Para quem</a>
          <a href="#contato" className="hover:text-foreground">Contato</a>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" size="sm"><Link to="/auth">Entrar</Link></Button>
          <div className="hidden sm:block"><WhatsButton label="Falar conosco" size="sm" /></div>
        </div>
      </div>
    </nav>

    <header className="relative overflow-hidden pt-32 pb-20">
      <div className="absolute inset-0 bg-gradient-lime opacity-25" />
      <div className="container relative text-center">
        <p className="inline-block rounded-full border border-border bg-card/60 px-4 py-2 text-sm text-primary">CRM com IA para empresas e empresários</p>
        <h1 className="mx-auto mt-6 max-w-5xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
          Venda mais com CRM, loja virtual e <span className="text-gradient-lime">IA atendendo no WhatsApp</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          Loja virtual com pagamentos, PDV, finanças e automações integradas a uma IA que atende e vende por você — tudo em um só sistema.
        </p>
        <div className="mt-10 flex justify-center"><WhatsButton label="Quero conhecer pelo WhatsApp" /></div>
      </div>
    </header>

    <section id="recursos" className="py-20">
      <div className="container">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Tudo que sua empresa precisa para vender</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-lime text-primary-foreground"><Icon className="h-5 w-5" /></div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section id="para-quem" className="py-20 border-y border-border bg-card/40">
      <div className="container grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold md:text-4xl">Para quem é o Omni Builder?</h2>
          <p className="mt-4 text-muted-foreground">Para qualquer empresário que quer organizar clientes, vender online e atender com inteligência artificial.</p>
        </div>
        <ul className="space-y-3">
          {audiences.map((a) => (
            <li key={a} className="flex gap-3 rounded-lg border border-border bg-background p-4"><Check className="h-5 w-5 shrink-0 text-primary" />{a}</li>
          ))}
        </ul>
      </div>
    </section>

    <section id="contato" className="py-24">
      <div className="container text-center">
        <h2 className="text-3xl font-bold md:text-4xl">Monte o sistema ideal para <span className="text-gradient-lime">sua empresa</span></h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Fale com nossa equipe no WhatsApp e receba uma apresentação personalizada.</p>
        <div className="mt-8 flex justify-center"><WhatsButton label="Chamar no WhatsApp" /></div>
      </div>
    </section>

    <footer className="border-t border-border py-10">
      <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground md:flex-row">
        <div className="flex flex-col gap-2 items-center md:items-start"><OmniBrand /><span>CRM, loja virtual e IA de vendas.</span></div>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">WhatsApp: (49) 99837-2865</a>
      </div>
    </footer>
  </div>
);

export default Index;
