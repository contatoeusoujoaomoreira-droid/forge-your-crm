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
 -- Reabertura: só a assinatura da própria empresa pode ser desfeita, e só pela função protegida.
 IF TG_OP='UPDATE' AND OLD.status='signed' AND OLD.party_role='contratado' AND NEW.status='pending'
    AND NEW.document_id=OLD.document_id AND NEW.party_role=OLD.party_role
    AND current_setting('app.ai_doc_reopen', true) = OLD.document_id::text
    AND NOT EXISTS (SELECT 1 FROM public.ai_document_final_pdfs WHERE document_id=OLD.document_id) THEN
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

CREATE OR REPLACE FUNCTION public.reopen_ai_document_for_edit(p_document_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE d public.ai_documents; uid uuid := auth.uid();
BEGIN
 IF uid IS NULL OR NOT public.has_role(uid, 'super_admin') THEN RAISE EXCEPTION 'Acesso negado.'; END IF;
 SELECT * INTO d FROM public.ai_documents WHERE id=p_document_id AND owner_id=uid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Documento não encontrado.'; END IF;
 IF d.status='signed' OR EXISTS (SELECT 1 FROM public.ai_document_final_pdfs WHERE document_id=d.id) THEN
  RAISE EXCEPTION 'Este contrato já foi concluído e não pode mais ser editado.';
 END IF;
 IF EXISTS (SELECT 1 FROM public.ai_document_signers WHERE document_id=d.id AND status='signed' AND party_role<>'contratado') THEN
  RAISE EXCEPTION 'O cliente já assinou: o texto não pode mais ser alterado.';
 END IF;
 PERFORM set_config('app.ai_doc_reopen', d.id::text, true);
 UPDATE public.ai_document_signers SET status='pending', signed_at=NULL, signature_kind=NULL, signature_image=NULL, ip_address=NULL, user_agent=NULL, content_hash=NULL, consent_text=NULL
  WHERE document_id=d.id AND party_role='contratado' AND status='signed';
 PERFORM set_config('app.ai_doc_reopen', '', true);
 DELETE FROM public.ai_document_certificate_authorizations WHERE document_id=d.id;
 UPDATE public.ai_documents SET status='draft', approved_at=NULL, content_hash=NULL, signed_at=NULL WHERE id=d.id;
 INSERT INTO public.ai_document_events(document_id, owner_id, event_type, actor, metadata)
  VALUES (d.id, uid, 'reopened', (SELECT email FROM auth.users WHERE id=uid), '{}'::jsonb);
END $$;

REVOKE ALL ON FUNCTION public.reopen_ai_document_for_edit(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reopen_ai_document_for_edit(uuid) TO authenticated, service_role;