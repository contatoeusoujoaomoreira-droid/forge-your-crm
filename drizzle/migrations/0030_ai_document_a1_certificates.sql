CREATE TABLE public.ai_document_certificates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), owner_id uuid NOT NULL, label text NOT NULL,
 holder_name text NOT NULL, issuer text NOT NULL, valid_from timestamptz NOT NULL, valid_until timestamptz NOT NULL,
 encrypted_payload text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_document_certificates TO service_role;
REVOKE ALL ON public.ai_document_certificates FROM anon, authenticated;
ALTER TABLE public.ai_document_certificates ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_document_certificates_owner_idx ON public.ai_document_certificates(owner_id, created_at DESC);
CREATE TABLE public.ai_document_certificate_authorizations (
 document_id uuid PRIMARY KEY REFERENCES public.ai_documents(id) ON DELETE CASCADE,
 owner_id uuid NOT NULL, certificate_id uuid NOT NULL REFERENCES public.ai_document_certificates(id),
 content_hash text NOT NULL, consent_text text NOT NULL, authorized_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_document_certificate_authorizations TO service_role;
REVOKE ALL ON public.ai_document_certificate_authorizations FROM anon, authenticated;
ALTER TABLE public.ai_document_certificate_authorizations ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_document_certificate_authorizations_owner_idx ON public.ai_document_certificate_authorizations(owner_id);
CREATE INDEX ai_document_certificate_authorizations_certificate_idx ON public.ai_document_certificate_authorizations(certificate_id);
CREATE TABLE public.ai_document_final_pdfs (
 document_id uuid PRIMARY KEY REFERENCES public.ai_documents(id) ON DELETE CASCADE,
 owner_id uuid NOT NULL, pdf_base64 text NOT NULL, pdf_sha256 text NOT NULL,
 certificate_holder text, signed_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.ai_document_final_pdfs TO service_role;
REVOKE ALL ON public.ai_document_final_pdfs FROM anon, authenticated;
ALTER TABLE public.ai_document_final_pdfs ENABLE ROW LEVEL SECURITY;
CREATE INDEX ai_document_final_pdfs_owner_idx ON public.ai_document_final_pdfs(owner_id);
CREATE OR REPLACE FUNCTION public.protect_ai_document_evidence() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF TG_TABLE_NAME = 'ai_documents' THEN
  IF OLD.content IS DISTINCT FROM NEW.content AND EXISTS (SELECT 1 FROM public.ai_document_signers WHERE document_id=OLD.id AND status='signed') THEN
   RAISE EXCEPTION 'Não é possível alterar conteúdo já assinado.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.ai_document_final_pdfs WHERE document_id=OLD.id) AND (NEW.content_hash IS DISTINCT FROM OLD.content_hash OR NEW.branding IS DISTINCT FROM OLD.branding OR NEW.title IS DISTINCT FROM OLD.title) THEN
   RAISE EXCEPTION 'O PDF final não pode ser alterado.';
  END IF;
  RETURN NEW;
 END IF;
 IF TG_OP IN ('UPDATE','DELETE') AND OLD.status='signed' THEN
  RAISE EXCEPTION 'Evidências de assinatura não podem ser alteradas ou excluídas.';
 END IF;
 IF TG_OP <> 'DELETE' AND NEW.status='signed' AND COALESCE(auth.role(),'') <> 'service_role' THEN
  RAISE EXCEPTION 'Assinaturas devem ser registradas pelo serviço protegido.';
 END IF;
 IF EXISTS (SELECT 1 FROM public.ai_document_final_pdfs WHERE document_id=COALESCE(NEW.document_id,OLD.document_id)) THEN
  RAISE EXCEPTION 'Signatários do PDF final não podem ser alterados.';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER protect_ai_document_content BEFORE UPDATE ON public.ai_documents FOR EACH ROW EXECUTE FUNCTION public.protect_ai_document_evidence();
CREATE TRIGGER protect_ai_document_signers BEFORE INSERT OR UPDATE OR DELETE ON public.ai_document_signers FOR EACH ROW EXECUTE FUNCTION public.protect_ai_document_evidence();