CREATE OR REPLACE FUNCTION public.protect_ai_document_evidence() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
 IF TG_OP='DELETE' AND NOT EXISTS(SELECT 1 FROM public.ai_documents WHERE id=OLD.document_id) THEN RETURN OLD; END IF;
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
REVOKE ALL ON FUNCTION public.protect_ai_document_evidence() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.protect_ai_document_evidence() TO service_role;