-- ==============================================================================
-- MK Venture Invoice System & 7-Year Expense Receipt Vault (ACP 1967)
-- Cloud persistence: public.mk_venture_store + private Storage bucket
-- ==============================================================================

-- 1. User-scoped JSONB store for MK Venture invoices, quotations, expenses & LHDN profile
CREATE TABLE IF NOT EXISTS public.mk_venture_store (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  store_key text NOT NULL DEFAULT 'default',
  payload jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT mk_venture_store_user_key_unique UNIQUE (user_id, store_key)
);

ALTER TABLE public.mk_venture_store ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users select own mk_venture_store" ON public.mk_venture_store;
CREATE POLICY "Users select own mk_venture_store"
  ON public.mk_venture_store
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users insert own mk_venture_store" ON public.mk_venture_store;
CREATE POLICY "Users insert own mk_venture_store"
  ON public.mk_venture_store
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users update own mk_venture_store" ON public.mk_venture_store;
CREATE POLICY "Users update own mk_venture_store"
  ON public.mk_venture_store
  FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users delete own mk_venture_store" ON public.mk_venture_store;
CREATE POLICY "Users delete own mk_venture_store"
  ON public.mk_venture_store
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

REVOKE ALL ON TABLE public.mk_venture_store FROM public, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mk_venture_store TO authenticated;

-- 2. Private Supabase Storage bucket for 7-year Expense Receipts (PDF / JPG / PNG / WebP, max 10 MB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'mk-venture-receipts',
  'mk-venture-receipts',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies: users can only access objects inside their own <user_id>/ prefix
DROP POLICY IF EXISTS "Users view own mk-venture-receipts" ON storage.objects;
CREATE POLICY "Users view own mk-venture-receipts"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'mk-venture-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Users upload own mk-venture-receipts" ON storage.objects;
CREATE POLICY "Users upload own mk-venture-receipts"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'mk-venture-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Users update own mk-venture-receipts" ON storage.objects;
CREATE POLICY "Users update own mk-venture-receipts"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'mk-venture-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'mk-venture-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

DROP POLICY IF EXISTS "Users delete own mk-venture-receipts" ON storage.objects;
CREATE POLICY "Users delete own mk-venture-receipts"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'mk-venture-receipts'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );
