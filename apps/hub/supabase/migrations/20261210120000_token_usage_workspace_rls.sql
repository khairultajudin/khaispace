-- ==============================================================================
-- KHAI SPACE HUB — TOKEN USAGE RLS HARDENING
-- Migration: 20261210120000_token_usage_workspace_rls.sql
-- Replaces the open SELECT policy (USING (true)) from 20261119164000 with a
-- workspace-scoped policy. The original migration is left untouched because it
-- may already have been applied to staging/production.
-- ==============================================================================

DROP POLICY IF EXISTS "Authenticated users can read token usage" ON public.token_usage;
DROP POLICY IF EXISTS "Members read own workspace token usage" ON public.token_usage;

CREATE POLICY "Members read own workspace token usage"
  ON public.token_usage
  FOR SELECT
  TO authenticated
  USING (public.is_workspace_member(workspace_id));

-- Rows with workspace_id IS NULL (machine-token writes) are not readable by
-- ordinary authenticated users. They remain available to the service role and
-- to the token-usage Edge Function for trusted machine-token callers.
