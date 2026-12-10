CREATE TABLE public.ai_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  doc_type text NOT NULL DEFAULT 'proposal' CHECK (doc_type IN ('proposal','contract')),
  number text NOT NULL,
  title text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  slug text NOT NULL UNIQUE,
  previous_slugs text[] NOT NULL DEFAULT '{}',
  access_token text NOT NULL DEFAULT encode(gen_random_bytes(24),'hex'),
  link_active boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  max_views integer,
  client_name text, client_company text, client_email text, client_phone text, client_document text,
  amount numeric NOT NULL DEFAULT 0,
  service_type text,
  content text NOT NULL DEFAULT '',
  form_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  branding jsonb NOT NULL DEFAULT '{}'::jsonb,
  ai_warnings jsonb NOT NULL DEFAULT '[]'::jsonb,
  versions jsonb NOT NULL DEFAULT '[]'::jsonb,
  template_id uuid,
  source_proposal_id uuid REFERENCES public.ai_documents(id) ON DELETE SET NULL,
  view_count integer NOT NULL DEFAULT 0,
  open_count integer NOT NULL DEFAULT 0,
  first_viewed_at timestamptz, last_viewed_at timestamptz,
  approved_at timestamptz, sent_at timestamptz, decided_at timestamptz, signed_at timestamptz,
  decision_note text,
  content_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_documents TO authenticated;
GRANT ALL ON public.ai_documents TO service_role;
ALTER TABLE public.ai_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage ai documents" ON public.ai_documents FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));
CREATE INDEX ai_documents_owner_idx ON public.ai_documents(owner_id, created_at DESC);
CREATE INDEX ai_documents_source_idx ON public.ai_documents(source_proposal_id);
CREATE TRIGGER ai_documents_touch BEFORE UPDATE ON public.ai_documents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.ai_document_signers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.ai_documents(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  party_role text NOT NULL DEFAULT 'contratante',
  name text NOT NULL,
  cpf text, email text,
  order_index integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'pending',
  signed_at timestamptz,
  signature_kind text,
  signature_image text,
  ip_address text, user_agent text, content_hash text, consent_text text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_document_signers TO authenticated;
GRANT ALL ON public.ai_document_signers TO service_role;
ALTER TABLE public.ai_document_signers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage ai signers" ON public.ai_document_signers FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));
CREATE INDEX ai_document_signers_doc_idx ON public.ai_document_signers(document_id, order_index);

CREATE TABLE public.ai_document_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES public.ai_documents(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL,
  event_type text NOT NULL,
  actor text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_document_events TO authenticated;
GRANT ALL ON public.ai_document_events TO service_role;
ALTER TABLE public.ai_document_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage ai events" ON public.ai_document_events FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));
CREATE INDEX ai_document_events_doc_idx ON public.ai_document_events(document_id, created_at);
CREATE INDEX ai_document_events_owner_idx ON public.ai_document_events(owner_id, created_at DESC);

CREATE TABLE public.ai_saved_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  label text NOT NULL,
  holder_name text NOT NULL,
  cpf text, role_title text, company text, cnpj text, email text,
  kind text NOT NULL DEFAULT 'drawn',
  image text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_saved_signatures TO authenticated;
GRANT ALL ON public.ai_saved_signatures TO service_role;
ALTER TABLE public.ai_saved_signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage own signatures" ON public.ai_saved_signatures FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));
CREATE INDEX ai_saved_signatures_owner_idx ON public.ai_saved_signatures(owner_id);

CREATE TABLE public.ai_contract_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'servicos',
  body text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_contract_templates TO authenticated;
GRANT ALL ON public.ai_contract_templates TO service_role;
ALTER TABLE public.ai_contract_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage templates" ON public.ai_contract_templates FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));
CREATE INDEX ai_contract_templates_owner_idx ON public.ai_contract_templates(owner_id);

CREATE TABLE public.ai_document_settings (
  owner_id uuid PRIMARY KEY,
  enabled boolean NOT NULL DEFAULT true,
  global_instructions text NOT NULL DEFAULT '',
  tone text NOT NULL DEFAULT 'profissional',
  provider_name text NOT NULL DEFAULT 'Lovable AI',
  monthly_limit integer NOT NULL DEFAULT 300,
  whatsapp_message text NOT NULL DEFAULT 'Olá, [nome]. Preparei seu documento. Você pode visualizar todos os detalhes pelo link abaixo:

[link]',
  company_name text, company_cnpj text, logo_url text, primary_color text DEFAULT '#572296',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_document_settings TO authenticated;
GRANT ALL ON public.ai_document_settings TO service_role;
ALTER TABLE public.ai_document_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Super admins manage own ai settings" ON public.ai_document_settings FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()))
  WITH CHECK ((select public.has_role((select auth.uid()),'super_admin')) AND owner_id = (select auth.uid()));