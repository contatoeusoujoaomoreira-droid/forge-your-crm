import { Link } from "react-router-dom";
import { Coins, ShieldCheck, Clock, Users, Bell } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserPlan, PLAN_DEFINITIONS } from "@/hooks/useUserPlan";
import { Button } from "@/components/ui/button";

export default function AccountOverview({ onRequestCredits }: { onRequestCredits: () => void }) {
  const { user } = useAuth();
  const plan = useUserPlan();
  return (
    <aside aria-label="Resumo da conta" className="min-w-0 space-y-5 lg:sticky lg:top-20 self-start">
      <div className="surface-card rounded-lg p-5 space-y-4">
        <h3 className="flex items-center gap-2 font-semibold"><Coins className="h-4 w-4 text-primary" /> Plano e créditos</h3>
        <p className="text-lg font-semibold">{PLAN_DEFINITIONS[plan.plan].label}</p>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Disponíveis</dt><dd className="font-mono">{plan.creditsBalance.toLocaleString("pt-BR")}</dd></div>
          <div className="flex justify-between gap-2"><dt className="text-muted-foreground">Mensais</dt><dd className="font-mono">{plan.creditsMonthly.toLocaleString("pt-BR")}</dd></div>
        </dl>
        <Button variant="outline" className="w-full" onClick={onRequestCredits}><Coins className="h-4 w-4 mr-2" /> Solicitar créditos</Button>
      </div>
      <div className="border-t border-border pt-5 space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-primary" /> Segurança da conta</h3>
        <div className="text-sm"><p className="text-muted-foreground">Sessão</p><p>{user ? "Conectada" : "Desconectada"}</p></div>
        {user?.last_sign_in_at && <div className="text-sm"><p className="flex items-center gap-2 text-muted-foreground"><Clock className="h-3.5 w-3.5" /> Último acesso</p><p className="mt-1">{new Date(user.last_sign_in_at).toLocaleString("pt-BR")}</p></div>}
        <div className="flex flex-col gap-1">
          <Button asChild variant="ghost" className="justify-start"><Link to="/dashboard?tab=team"><Users className="h-4 w-4 mr-2" /> Equipe e acessos</Link></Button>
          <Button asChild variant="ghost" className="justify-start"><Link to="/dashboard?tab=alerts"><Bell className="h-4 w-4 mr-2" /> Alertas e sons</Link></Button>
        </div>
      </div>
    </aside>
  );
}