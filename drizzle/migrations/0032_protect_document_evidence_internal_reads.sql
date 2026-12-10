ALTER FUNCTION public.protect_ai_document_evidence() SECURITY DEFINER;
REVOKE ALL ON FUNCTION public.protect_ai_document_evidence() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.protect_ai_document_evidence() TO service_role;