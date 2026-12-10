import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AiDoc } from '@/lib/aiDocuments';
import Overview from './Overview';
import ProposalCreator from './ProposalCreator';
import ContractCreator from './ContractCreator';
import DocumentsTable from './DocumentsTable';
import DocumentDetail from './DocumentDetail';
import SignaturesManager from './SignaturesManager';
import AiDocSettings from './AiDocSettings';

/** Módulo IA Propostas & Contratos — exclusivo do Super Admin. */
export default function AiDocumentsHub() {
  const [tab, setTab] = useState('overview'); const [docs, setDocs] = useState<AiDoc[]>([]); const [open, setOpen] = useState<string | null>(null); const [fromProposal, setFromProposal] = useState<string | null>(null);
  const load = useCallback(async () => {
    const all: AiDoc[] = [];
    for (let from = 0; ; from += 1000) { const { data } = await supabase.from('ai_documents').select('*').order('created_at', { ascending: false }).order('id').range(from, from + 999); all.push(...((data || []) as any)); if (!data || data.length < 1000) break; }
    setDocs(all);
  }, []);
  useEffect(() => { load(); }, [load, open]);
  const openDoc = (id: string) => { setOpen(id); };
  if (open) return <DocumentDetail id={open} onBack={() => setOpen(null)} onMakeContract={pid => { setOpen(null); setFromProposal(pid); setTab('contract'); }} />;
  return <Tabs value={tab} onValueChange={setTab}>
    <TabsList className="h-auto w-full flex-wrap justify-start">
      <TabsTrigger value="overview">Visão geral</TabsTrigger><TabsTrigger value="proposal">Criar proposta com IA</TabsTrigger><TabsTrigger value="contract">Criar contrato com IA</TabsTrigger>
      <TabsTrigger value="docs">Documentos e histórico</TabsTrigger><TabsTrigger value="signatures">Monitoramento de assinaturas</TabsTrigger><TabsTrigger value="mine">Minhas assinaturas</TabsTrigger><TabsTrigger value="settings">Configurações da IA</TabsTrigger>
    </TabsList>
    <TabsContent value="overview" className="pt-4"><Overview docs={docs} onOpen={openDoc} /></TabsContent>
    <TabsContent value="proposal" className="pt-4"><ProposalCreator onCreated={openDoc} /></TabsContent>
    <TabsContent value="contract" className="pt-4"><ContractCreator presetProposal={fromProposal} onCreated={openDoc} /></TabsContent>
    <TabsContent value="docs" className="pt-4"><DocumentsTable docs={docs} onOpen={openDoc} onChanged={load} /></TabsContent>
    <TabsContent value="signatures" className="pt-4"><DocumentsTable docs={docs.filter(d => d.doc_type === 'contract')} onOpen={openDoc} signedOnly onChanged={load} /></TabsContent>
    <TabsContent value="mine" className="pt-4"><SignaturesManager /></TabsContent>
    <TabsContent value="settings" className="pt-4"><AiDocSettings /></TabsContent>
  </Tabs>;
}
