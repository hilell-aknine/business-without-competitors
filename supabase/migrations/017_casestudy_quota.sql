-- 017 — daily quota for the per-lesson case study (api/case-study.js), 2026-11-29.
--
-- Same approach as 016: 014's sandbox_consume() and 016's game_consume() are
-- left untouched; case study gets its own SECURITY DEFINER counter function,
-- routed to from api/_lib/quota.js (RPC map). Until this runs, quota.js falls
-- back to its in-memory soft cap, so the feature works either way; this makes
-- the cap hold across Vercel instances.
--
-- Run after 014 and 016.

-- Widen the kind check: drop whatever check holds "transcribe" (found by its
-- definition, as 016 does) and re-add it with every kind known so far.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.sandbox_usage'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%transcribe%'
  LOOP
    EXECUTE format('ALTER TABLE public.sandbox_usage DROP CONSTRAINT %I', r.conname);
  END LOOP;
END;
$$;

ALTER TABLE public.sandbox_usage
  ADD CONSTRAINT sandbox_usage_kind_check
  CHECK (kind IN ('sandbox', 'transcribe', 'game_judge', 'game_hint', 'casestudy'));

-- Same contract as sandbox_consume() in 014: +1 on today's counter
-- (Asia/Jerusalem), returns calls left, or -1 when the cap is reached.
CREATE OR REPLACE FUNCTION public.casestudy_consume(p_kind text, p_cap integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_day   date := (now() AT TIME ZONE 'Asia/Jerusalem')::date;
  v_count integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'auth required' USING ERRCODE = '28000';
  END IF;
  IF p_kind IS DISTINCT FROM 'casestudy' OR p_cap IS NULL OR p_cap < 1 OR p_cap > 1000 THEN
    RAISE EXCEPTION 'bad arguments' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.sandbox_usage AS u (user_id, day, kind, count)
  VALUES (v_uid, v_day, p_kind, 1)
  ON CONFLICT (user_id, day, kind)
  DO UPDATE SET count = u.count + 1
  WHERE u.count < p_cap
  RETURNING u.count INTO v_count;

  IF v_count IS NULL THEN
    RETURN -1;
  END IF;
  RETURN p_cap - v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.casestudy_consume(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.casestudy_consume(text, integer) TO authenticated;
