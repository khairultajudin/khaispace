-- ==============================================================================
-- KHAI SPACE HUB — TOKEN USAGE RLS REGRESSION TEST
-- Test 04: workspace-scoped SELECT on public.token_usage (IDOR regression).
-- Run against a staging DB AFTER 20261210120000_token_usage_workspace_rls.sql.
-- Ends with an intentional ROLLBACK-safe exception marker; no fixtures persist.
-- Against the old "USING (true)" policy this test FAILS on the first leak check.
-- ==============================================================================

DO $$
DECLARE
  user_a uuid := '11111111-1111-1111-1111-111111111111';
  user_b uuid := '22222222-2222-2222-2222-222222222222';
  user_nonmember uuid := '77777777-7777-7777-7777-777777777777';
  ws_a uuid;
  ws_b uuid;
  v_count int;
  v_denied boolean;
BEGIN
  -- Privileged fixture setup
  INSERT INTO auth.users (id, email, email_confirmed_at) VALUES
    (user_a, 'token-a@example.com', now()),
    (user_b, 'token-b@example.com', now()),
    (user_nonmember, 'token-n@example.com', now());

  ws_a := public.create_workspace_with_owner('Token WS A');
  ws_b := public.create_workspace_with_owner('Token WS B');

  INSERT INTO public.token_usage (command, source, workspace_id)
    VALUES ('a-command', 'hermes', ws_a), ('b-command', 'antigravity', ws_b);

  -- 1. Member A sees only Workspace A rows
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claim.sub', user_a::text, true);
  SELECT count(*) INTO v_count FROM public.token_usage WHERE workspace_id = ws_a;
  IF v_count != 1 THEN RAISE EXCEPTION 'RLS Failure: Member A cannot read own workspace token_usage'; END IF;
  SELECT count(*) INTO v_count FROM public.token_usage WHERE workspace_id = ws_b;
  IF v_count != 0 THEN RAISE EXCEPTION 'RLS Leak: Member A read % rows from Workspace B!', v_count; END IF;

  -- 2. Member B sees only Workspace B rows
  PERFORM set_config('request.jwt.claim.sub', user_b::text, true);
  SELECT count(*) INTO v_count FROM public.token_usage WHERE workspace_id = ws_b;
  IF v_count != 1 THEN RAISE EXCEPTION 'RLS Failure: Member B cannot read own workspace token_usage'; END IF;
  SELECT count(*) INTO v_count FROM public.token_usage WHERE workspace_id = ws_a;
  IF v_count != 0 THEN RAISE EXCEPTION 'RLS Leak: Member B read % rows from Workspace A!', v_count; END IF;

  -- 3. Non-member sees nothing
  PERFORM set_config('request.jwt.claim.sub', user_nonmember::text, true);
  SELECT count(*) INTO v_count FROM public.token_usage;
  IF v_count != 0 THEN RAISE EXCEPTION 'RLS Leak: Non-member read % token_usage rows!', v_count; END IF;
  RESET ROLE;

  -- 4. anon cannot SELECT at all
  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claim.sub', '', true);
  v_denied := false;
  BEGIN
    PERFORM count(*) FROM public.token_usage;
  EXCEPTION WHEN insufficient_privilege THEN
    v_denied := true;
  END;
  RESET ROLE;
  IF NOT v_denied THEN RAISE EXCEPTION 'Privilege Leak: anon could SELECT public.token_usage!'; END IF;

  RAISE EXCEPTION 'TOKEN_USAGE_RLS_ALL_TESTS_PASSED_INTENTIONAL_ROLLBACK';
END $$;
