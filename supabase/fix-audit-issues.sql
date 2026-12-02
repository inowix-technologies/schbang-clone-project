-- Audit follow-up fixes for the Inowix website (run in Supabase SQL Editor).
-- Safe to re-run: uses CREATE OR REPLACE / DROP IF EXISTS.

-- ---------------------------------------------------------------------------
-- 1) Blog view counter
--    RLS blocks anonymous UPDATE on blogs, so the client cannot bump views
--    itself. This SECURITY DEFINER RPC increments the counter atomically.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.increment_blog_views(p_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.blogs
  SET views = COALESCE(views, 0) + 1
  WHERE id = p_id
    AND status = 'published';
$$;

REVOKE ALL ON FUNCTION public.increment_blog_views(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_blog_views(uuid) TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2) Optional hardening: constrain lead source / status to known values.
--    Commented out by default so existing rows (and any custom sources) keep
--    working. Uncomment after cleaning up unexpected values if desired.
-- ---------------------------------------------------------------------------
-- ALTER TABLE public.contact_leads
--   DROP CONSTRAINT IF EXISTS contact_leads_source_check;
-- ALTER TABLE public.contact_leads
--   ADD CONSTRAINT contact_leads_source_check
--   CHECK (source IN (
--     'website', 'hackathon', 'planner', 'ai-automation', 'healthcare',
--     'contact', 'quote', 'qualification', 'game', 'blog', 'other'
--   ));
--
-- ALTER TABLE public.contact_leads
--   DROP CONSTRAINT IF EXISTS contact_leads_status_check;
-- ALTER TABLE public.contact_leads
--   ADD CONSTRAINT contact_leads_status_check
--   CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost'));
