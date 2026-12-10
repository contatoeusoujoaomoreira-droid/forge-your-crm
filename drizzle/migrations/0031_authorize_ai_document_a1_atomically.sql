CREATE OR REPLACE FUNCTION public.authorize_ai_document_a1(p_document_id uuid,p_owner_id uuid,p_certificate_id uuid,p_content text,p_hash text,p_consent text,p_ip text,p_user_agent text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE d public.ai_documents; c public.ai_document_certificates; sid uuid;
BEGIN
 SELECT * INTO d FROM public.ai_documents WHERE id=p_document_id AND owner_id=p_owner_id FOR UPDATE;
 IF NOT FOUND OR d.doc_type <> 'contract' OR d.approved_at IS NULL OR d.content IS DISTINCT FROM p_content OR d.status IN ('cancelled','refused','expired','signed') THEN RAISE EXCEPTION 'Contrato não disponível para esta assinatura.'; END IF;
 SELECT * INTO c FROM public.ai_document_certificates WHERE id=p_certificate_id AND owner_id=p_owner_id;
 IF NOT FOUND OR c.valid_from>now() OR c.valid_until<=now() THEN RAISE EXCEPTION 'Certificado indisponível ou vencido.'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.ai_document_signers WHERE document_id=d.id AND party_role<>'contratado') THEN RAISE EXCEPTION 'Adicione o cliente aos signatários antes de autorizar o A1.'; END IF;
 SELECT id INTO sid FROM public.ai_document_signers WHERE document_id=d.id AND party_role='contratado' LIMIT 1;
 IF EXISTS(SELECT 1 FROM public.ai_document_signers WHERE id=sid AND status='signed') THEN RAISE EXCEPTION 'A empresa já assinou este contrato.'; END IF;
 INSERT INTO public.ai_document_certificate_authorizations(document_id,owner_id,certificate_id,content_hash,consent_text) VALUES(d.id,p_owner_id,c.id,p_hash,p_consent);
 IF sid IS NULL THEN
  INSERT INTO public.ai_document_signers(document_id,owner_id,party_role,name,order_index,status,signed_at,signature_kind,content_hash,consent_text,ip_address,user_agent) VALUES(d.id,p_owner_id,'contratado',c.holder_name,0,'signed',now(),'certificate_a1',p_hash,p_consent,p_ip,p_user_agent);
 ELSE
  UPDATE public.ai_document_signers SET name=c.holder_name,order_index=0,status='signed',signed_at=now(),signature_kind='certificate_a1',content_hash=p_hash,consent_text=p_consent,ip_address=p_ip,user_agent=p_user_agent WHERE id=sid;
 END IF;
 UPDATE public.ai_documents SET content_hash=p_hash,status=CASE WHEN EXISTS(SELECT 1 FROM public.ai_document_signers WHERE document_id=d.id AND status<>'signed') THEN 'partially_signed' ELSE 'signed' END,signed_at=CASE WHEN NOT EXISTS(SELECT 1 FROM public.ai_document_signers WHERE document_id=d.id AND status<>'signed') THEN now() ELSE NULL END WHERE id=d.id;
END $$;
REVOKE ALL ON FUNCTION public.authorize_ai_document_a1(uuid,uuid,uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.authorize_ai_document_a1(uuid,uuid,uuid,text,text,text,text,text) TO service_role;