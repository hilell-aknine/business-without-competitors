-- 023: members. Phone at sign-up, watch tracking, feedback, and the door for the WhatsApp bot.
-- ASCII-only comments (see 006). Undo: 023_members.undo.sql

-- 1. A learner may change only the own name. Before this, any signed-in user could
--    set the own role to 'admin' (table-wide UPDATE + a policy that checks only the id).
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, last_seen_at) ON public.profiles TO authenticated;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS phone_at timestamptz,
  ADD COLUMN IF NOT EXISTS phone_verified_at timestamptz,   -- the person wrote to the bot from this number
  ADD COLUMN IF NOT EXISTS wa_ok boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS wa_ok_at timestamptz;
CREATE INDEX IF NOT EXISTS profiles_phone_idx ON public.profiles (phone);

-- 2. One form for every phone: digits with the country code (972541234567). NULL when it is not a phone.
CREATE OR REPLACE FUNCTION public.norm_phone(p text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path TO '' AS $$
  WITH a AS (SELECT pg_catalog.btrim(coalesce(p, '')) t),
  b AS (SELECT t, pg_catalog.regexp_replace(t, '[^0-9]', '', 'g') d FROM a WHERE t ~ '^[+0-9 ().-]{7,30}$'),
  c AS (SELECT CASE
      WHEN t LIKE '+%' THEN d
      WHEN d LIKE '00%' THEN pg_catalog.substr(d, 3)
      WHEN d LIKE '0%' THEN '972' || pg_catalog.substr(d, 2)
      ELSE d END d FROM b),
  e AS (SELECT CASE WHEN d LIKE '9720%' THEN '972' || pg_catalog.substr(d, 5) ELSE d END d FROM c)
  SELECT d FROM e
   WHERE CASE WHEN d LIKE '972%' THEN d ~ '^9725[0-9]{8}$' ELSE d ~ '^[1-9][0-9]{9,14}$' END;
$$;

-- 3. Sign-up keeps the phone too. A bad value never blocks the sign-up: it stays empty and is asked again.
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  m jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
  ph text := public.norm_phone(m ->> 'phone');
  ok boolean := ph IS NOT NULL AND coalesce(m ->> 'wa_ok', '') = 'true';
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, phone_at, wa_ok, wa_ok_at)
  VALUES (NEW.id, NEW.email,
    pg_catalog.left(nullif(pg_catalog.btrim(coalesce(m ->> 'full_name', m ->> 'name', '')), ''), 120),
    ph, CASE WHEN ph IS NOT NULL THEN now() END, ok, CASE WHEN ok THEN now() END)
  ON CONFLICT (id) DO UPDATE SET
    full_name = coalesce(profiles.full_name, EXCLUDED.full_name),
    phone = coalesce(profiles.phone, EXCLUDED.phone),
    phone_at = coalesce(profiles.phone_at, EXCLUDED.phone_at);
  RETURN NEW;
END $$;

-- 4. The one-time screen (Google sign-in, older accounts) saves here.
CREATE OR REPLACE FUNCTION public.save_contact(p_name text, p_phone text, p_wa_ok boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  uid uuid := auth.uid();
  ph text := public.norm_phone(p_phone);
  nm text := pg_catalog.left(nullif(pg_catalog.btrim(coalesce(p_name, '')), ''), 120);
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF ph IS NULL THEN RAISE EXCEPTION 'bad_phone'; END IF;
  INSERT INTO public.profiles (id, email)
    SELECT u.id, u.email FROM auth.users u WHERE u.id = uid ON CONFLICT (id) DO NOTHING;
  UPDATE public.profiles p SET
    full_name = coalesce(nm, p.full_name),
    phone_verified_at = CASE WHEN p.phone = ph THEN p.phone_verified_at END,
    phone_at = CASE WHEN p.phone = ph THEN p.phone_at ELSE now() END,
    phone = ph,
    wa_ok_at = CASE WHEN coalesce(p_wa_ok, false) THEN CASE WHEN p.wa_ok THEN p.wa_ok_at ELSE now() END END,
    wa_ok = coalesce(p_wa_ok, false)
  WHERE p.id = uid;
  RETURN true;
END $$;

CREATE OR REPLACE FUNCTION public.has_contact() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND (p.phone IS NOT NULL OR p.role = 'admin'));
$$;

-- 5. No phone, no lessons: checked in the database and not only on the screen.
--    The first lesson for visitors goes through guest_first_lesson() and is not touched.
DROP POLICY IF EXISTS pc_lessons_need_contact ON public.private_course_lessons;
CREATE POLICY pc_lessons_need_contact ON public.private_course_lessons
  AS RESTRICTIVE FOR SELECT TO authenticated USING ((SELECT public.has_contact()));

-- 6. What was really watched.
CREATE TABLE IF NOT EXISTS public.lesson_watch (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.private_courses(id) ON DELETE CASCADE,
  ord integer NOT NULL,
  watched integer NOT NULL DEFAULT 0,      -- seconds of real playing
  furthest integer NOT NULL DEFAULT 0,     -- furthest second reached
  duration integer NOT NULL DEFAULT 0,
  first_at timestamptz NOT NULL DEFAULT now(),
  last_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id, ord));
CREATE TABLE IF NOT EXISTS public.member_days (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL, PRIMARY KEY (user_id, day));
CREATE TABLE IF NOT EXISTS public.member_feedback (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id text REFERENCES public.private_courses(id) ON DELETE SET NULL,
  ord integer,
  rating smallint CHECK (rating BETWEEN 1 AND 5),
  would_pay boolean,
  did_exercise boolean,                    -- the one number that says whether a lesson leads to action
  body text CHECK (pg_catalog.length(body) <= 2000),
  source text NOT NULL CHECK (source IN ('site', 'bot')),
  created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS member_feedback_user ON public.member_feedback (user_id, created_at DESC);

ALTER TABLE public.lesson_watch ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.lesson_watch, public.member_days, public.member_feedback FROM anon, authenticated;
GRANT SELECT ON public.lesson_watch, public.member_days, public.member_feedback TO authenticated;
DROP POLICY IF EXISTS watch_read ON public.lesson_watch;
DROP POLICY IF EXISTS days_read ON public.member_days;
DROP POLICY IF EXISTS feedback_read ON public.member_feedback;
CREATE POLICY watch_read ON public.lesson_watch FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin(auth.uid())));
CREATE POLICY days_read ON public.member_days FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin(auth.uid())));
CREATE POLICY feedback_read ON public.member_feedback FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_admin(auth.uid())));

-- May this signed-in user open this lesson? (same rule as the lesson policies)
CREATE OR REPLACE FUNCTION public.can_open_lesson(p_course text, p_ord integer) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  SELECT public.has_contact() AND EXISTS (
    SELECT 1 FROM public.private_course_lessons l JOIN public.private_courses c ON c.id = l.course_id
     WHERE l.course_id = p_course AND l.ord = p_ord
       AND ((c.visibility = 'open' AND NOT c.soon) OR EXISTS (
         SELECT 1 FROM public.private_course_access a WHERE a.course_id = c.id AND a.user_id = auth.uid())));
$$;

-- The player reports every 20 seconds of playing. Time is capped by the real clock.
CREATE OR REPLACE FUNCTION public.watch_ping(p_course text, p_ord integer, p_played integer, p_at integer, p_duration integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  uid uuid := auth.uid();
  dur integer := least(greatest(coalesce(p_duration, 0), 0), 14400);
  pos integer := least(greatest(coalesce(p_at, 0), 0), 14400);
  add_s integer := least(greatest(coalesce(p_played, 0), 0), 60);
BEGIN
  IF uid IS NULL OR NOT public.can_open_lesson(p_course, p_ord) THEN RETURN; END IF;
  INSERT INTO public.lesson_watch AS w (user_id, course_id, ord, watched, furthest, duration)
  VALUES (uid, p_course, p_ord, add_s, pos, dur)
  ON CONFLICT (user_id, course_id, ord) DO UPDATE SET
    watched = greatest(w.watched, least(w.watched + add_s, 60 + 2 * extract(epoch FROM now() - w.first_at)::integer)),
    furthest = greatest(w.furthest, pos),
    duration = CASE WHEN dur > 0 THEN dur ELSE w.duration END,
    last_at = now();
  INSERT INTO public.member_days VALUES (uid, (now() AT TIME ZONE 'Asia/Jerusalem')::date) ON CONFLICT DO NOTHING;
END $$;

CREATE OR REPLACE FUNCTION public.send_feedback(p_course text, p_ord integer, p_rating integer, p_would_pay boolean, p_did_exercise boolean, p_body text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE uid uuid := auth.uid(); t text := pg_catalog.left(nullif(pg_catalog.btrim(coalesce(p_body, '')), ''), 2000);
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'not_signed_in'; END IF;
  IF NOT public.can_open_lesson(p_course, p_ord) THEN RAISE EXCEPTION 'no_lesson'; END IF;
  IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION 'bad_rating'; END IF;
  IF (SELECT count(*) FROM public.member_feedback f WHERE f.user_id = uid AND f.created_at > now() - interval '1 day') >= 40
    THEN RAISE EXCEPTION 'too_many'; END IF;
  INSERT INTO public.member_feedback (user_id, course_id, ord, rating, would_pay, did_exercise, body, source)
  VALUES (uid, p_course, p_ord, p_rating, p_would_pay, p_did_exercise, t, 'site');
END $$;

-- 7. The bot. It never gets a database key: it sends its own token, the database knows only
--    the SHA-256 of it, and one function decides what may be done. Cancel: set revoked_at.
CREATE EXTENSION IF NOT EXISTS pg_net;
CREATE SCHEMA IF NOT EXISTS bot;
REVOKE ALL ON SCHEMA bot FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS bot.tokens (
  hash text PRIMARY KEY CHECK (hash ~ '^[0-9a-f]{64}$'), label text NOT NULL UNIQUE,
  scope text NOT NULL DEFAULT 'member' CHECK (scope IN ('member', 'owner')),  -- member: one person by phone; owner: lists and totals too
  created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz);
CREATE TABLE IF NOT EXISTS bot.calls (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, label text NOT NULL, tool text NOT NULL,
  member uuid, email_hash text, ok boolean NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS calls_label_at ON bot.calls (label, at DESC);
ALTER TABLE bot.tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE bot.calls ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE VIEW bot.members AS
SELECT p.id, p.full_name, p.phone, p.phone_verified_at IS NOT NULL AS phone_verified, p.wa_ok,
  p.created_at AS joined_at,
  coalesce(w.started, 0) AS lessons_started, coalesce(w.finished, 0) AS lessons_finished,
  coalesce(w.minutes, 0) AS minutes_watched, coalesce(d.days, 0) AS active_days, w.last_at AS last_watched_at
FROM public.profiles p
LEFT JOIN LATERAL (SELECT count(*)::int started,
    count(*) FILTER (WHERE x.duration > 0 AND x.furthest >= 0.9 * x.duration AND x.watched >= 0.5 * x.duration)::int finished,
    pg_catalog.round(sum(x.watched) / 60.0)::int minutes, max(x.last_at) last_at
  FROM public.lesson_watch x WHERE x.user_id = p.id) w ON true
LEFT JOIN LATERAL (SELECT count(*)::int days FROM public.member_days x WHERE x.user_id = p.id) d ON true
WHERE p.role IS DISTINCT FROM 'admin';

CREATE OR REPLACE FUNCTION public.library_bot(p_token text, p_tool text, p_args jsonb DEFAULT '{}'::jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
DECLARE
  who text; sc text; a jsonb := coalesce(p_args, '{}'::jsonb); ph text; em text; eh text; n integer; m uuid; out jsonb; body text; since timestamptz;
BEGIN
  SELECT t.label, t.scope INTO who, sc FROM bot.tokens t
   WHERE pg_catalog.length(p_token) BETWEEN 40 AND 200 AND t.revoked_at IS NULL
     AND t.hash = pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_token, 'UTF8')), 'hex');
  IF who IS NULL THEN RETURN '{"error":"unauthorized"}'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('library_bot:' || who));
  IF (SELECT count(*) FROM bot.calls c WHERE c.label = who AND c.at > now() - interval '1 minute') >= 60
    THEN RETURN '{"error":"rate_limited"}'; END IF;

  IF p_tool = 'scope' THEN RETURN pg_catalog.jsonb_build_object('scope', sc); END IF;
  IF sc <> 'owner' AND p_tool NOT IN ('find_member', 'member_activity', 'add_feedback', 'confirm_phone', 'login_help', 'send_login_link', 'list_courses') THEN
    INSERT INTO bot.calls (label, tool, ok) VALUES (who, pg_catalog.left(coalesce(p_tool, ''), 40), false);
    RETURN '{"error":"not_allowed"}';
  END IF;

  n := CASE WHEN a ->> 'limit' ~ '^[0-9]{1,3}$' THEN least(greatest((a ->> 'limit')::int, 1), 200) ELSE 50 END;
  ph := public.norm_phone(a ->> 'phone');
  em := pg_catalog.lower(pg_catalog.left(pg_catalog.btrim(coalesce(a ->> 'email', '')), 254));
  IF p_tool IN ('find_member', 'member_activity', 'confirm_phone', 'add_feedback', 'login_help') OR (p_tool = 'send_login_link' AND em = '') THEN
    IF ph IS NULL THEN out := '{"error":"bad_phone"}';
    ELSE -- never guess between two accounts with one number
      SELECT CASE WHEN count(*) = 1 THEN (pg_catalog.array_agg(x.id))[1] END,
             CASE WHEN count(*) = 0 THEN '{"found":false}'::jsonb WHEN count(*) > 1 THEN '{"error":"several_members_with_this_phone"}'::jsonb END
        INTO m, out FROM bot.members x WHERE x.phone = ph;
    END IF;
  END IF;

  IF out IS NOT NULL THEN NULL;
  ELSIF p_tool = 'find_member' THEN
    SELECT pg_catalog.jsonb_build_object('found', true, 'member', (pg_catalog.to_jsonb(x) - 'id') || CASE WHEN sc = 'owner' THEN '{}' ELSE pg_catalog.jsonb_build_object('full_name', pg_catalog.split_part(coalesce(x.full_name, ''), ' ', 1)) END::jsonb) INTO out FROM bot.members x WHERE x.id = m;
  ELSIF p_tool = 'member_activity' THEN
    SELECT pg_catalog.jsonb_build_object('found', true, 'lessons', coalesce(pg_catalog.jsonb_agg(z), '[]')) INTO out FROM (
      SELECT c.title AS course, l.title AS lesson, w.ord AS lesson_number, pg_catalog.round(w.watched / 60.0, 1) AS minutes_watched,
        CASE WHEN w.duration > 0 THEN least(100, pg_catalog.round(100.0 * w.furthest / w.duration)) END AS reached_percent, w.last_at
      FROM public.lesson_watch w JOIN public.private_courses c ON c.id = w.course_id
      JOIN public.private_course_lessons l ON l.course_id = w.course_id AND l.ord = w.ord
      WHERE w.user_id = m ORDER BY w.last_at DESC LIMIT n) z;
  ELSIF p_tool = 'login_help' THEN -- "I forgot how I signed up": the way in and a masked email, never the full one
    SELECT pg_catalog.jsonb_build_object('found', true,
      'signs_in_with', (SELECT coalesce(pg_catalog.jsonb_agg(DISTINCT CASE i.provider WHEN 'email' THEN 'password' ELSE i.provider END), '[]') FROM auth.identities i WHERE i.user_id = m),
      'email_hint', pg_catalog.left(u.email, 2) || '***@' || pg_catalog.split_part(u.email, '@', 2),
      'email_confirmed', u.email_confirmed_at IS NOT NULL, 'last_sign_in', u.last_sign_in_at) INTO out FROM auth.users u WHERE u.id = m;
  ELSIF p_tool = 'send_login_link' THEN
    -- The database itself asks the site's sign-in service for a "forgot password" mail (the public key every page carries).
    -- The address never leaves the database, and the reply never says whether an address is registered.
    IF em <> '' THEN m := NULL; END IF;
    SELECT u.id, pg_catalog.lower(u.email) INTO m, body FROM auth.users u JOIN bot.members x ON x.id = u.id
      WHERE CASE WHEN em = '' THEN u.id = m ELSE pg_catalog.lower(u.email) = em END;
    out := '{"done":true,"note":"If this person is registered, a link is on its way to the registered email. Check the spam folder too."}';
    IF body IS NOT NULL THEN
      PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('library_bot_mail')); -- one shared limit for all tokens
      eh := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(body, 'UTF8')), 'hex');
      IF (SELECT count(*) FROM bot.calls c WHERE c.email_hash = eh AND c.at > now() - interval '1 day') >= 3
        OR (SELECT count(*) FROM bot.calls c WHERE c.email_hash IS NOT NULL AND c.at > now() - interval '1 hour') >= 30
      THEN eh := NULL; IF em = '' THEN out := '{"error":"too_many_links_today"}'; END IF;
      ELSE
        PERFORM net.http_post(url := 'https://hiosnmkszdktirpfzjqi.supabase.co/auth/v1/recover?redirect_to=https%3A%2F%2Fbusiness-without-competitors.vercel.app%2Fpages%2Freset-password.html',
          body := pg_catalog.jsonb_build_object('email', body),
          headers := '{"Content-Type":"application/json","apikey":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhpb3NubWtzemRrdGlycGZ6anFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg0MjkyNzksImV4cCI6MjA5NDAwNTI3OX0.05RyNeLVWLXDMUVBV-C7kq2e0hamg5oQttMiKp8UaMQ"}'::jsonb);
      END IF;
    END IF;
  ELSIF p_tool = 'list_courses' THEN
    SELECT pg_catalog.jsonb_build_object('courses', coalesce(pg_catalog.jsonb_agg(z ORDER BY z.ready DESC, z.title), '[]')) INTO out FROM (
      SELECT c.title, c.subtitle, c.author AS based_on, NOT c.soon AS ready,
        CASE WHEN NOT c.soon THEN 'https://business-without-competitors.vercel.app/pages/private-course.html?c=' || c.id END AS link,
        CASE WHEN NOT c.soon THEN (SELECT pg_catalog.jsonb_agg(l.title ORDER BY l.ord) FROM public.private_course_lessons l WHERE l.course_id = c.id) END AS lessons
      FROM public.private_courses c WHERE c.visibility = 'open') z;
  ELSIF p_tool = 'search_members' THEN
    body := pg_catalog.lower(pg_catalog.btrim(coalesce(a ->> 'text', '')));
    IF pg_catalog.length(body) < 2 THEN out := '{"error":"text_required"}';
    ELSE SELECT pg_catalog.jsonb_build_object('members', coalesce(pg_catalog.jsonb_agg(z), '[]')) INTO out FROM (
      SELECT x.full_name, x.phone, u.email, x.joined_at, x.last_watched_at FROM bot.members x JOIN auth.users u ON u.id = x.id
      WHERE pg_catalog.strpos(pg_catalog.lower(coalesce(x.full_name, '')), body) > 0 OR pg_catalog.strpos(pg_catalog.lower(coalesce(u.email, '')), body) > 0
      ORDER BY x.joined_at DESC LIMIT n) z;
    END IF;
  ELSIF p_tool = 'set_member_phone' THEN
    IF ph IS NULL THEN out := '{"error":"bad_phone"}';
    ELSE
      UPDATE public.profiles p SET phone = ph, phone_at = now(), phone_verified_at = NULL, wa_ok = false, wa_ok_at = NULL FROM auth.users u
        WHERE u.id = p.id AND pg_catalog.lower(u.email) = em AND p.role IS DISTINCT FROM 'admin' RETURNING p.id INTO m;
      out := pg_catalog.jsonb_build_object('found', m IS NOT NULL, 'saved', m IS NOT NULL);
    END IF;
  ELSIF p_tool = 'confirm_phone' THEN
    UPDATE public.profiles p SET phone_verified_at = coalesce(p.phone_verified_at, now()) WHERE p.id = m AND p.phone = ph;
    out := pg_catalog.jsonb_build_object('found', FOUND, 'saved', FOUND);
  ELSIF p_tool = 'add_feedback' THEN
    body := pg_catalog.left(nullif(pg_catalog.btrim(coalesce(a ->> 'text', '')), ''), 2000);
    IF body IS NULL THEN out := '{"error":"text_required"}';
    ELSIF (a ->> 'rating') IS NOT NULL AND (a ->> 'rating') !~ '^[1-5]$' THEN out := '{"error":"bad_rating"}';
    ELSE
      INSERT INTO public.member_feedback (user_id, rating, would_pay, body, source) VALUES (m, (a ->> 'rating')::smallint,
        CASE a ->> 'would_pay' WHEN 'true' THEN true WHEN 'false' THEN false END, body, 'bot');
      out := '{"found":true,"saved":true}';
    END IF;
  ELSIF p_tool = 'list_members' THEN
    IF coalesce(a ->> 'filter', 'all') NOT IN ('all', 'not_started', 'started', 'returned', 'inactive') THEN out := '{"error":"bad_filter"}';
    ELSE
      SELECT pg_catalog.jsonb_build_object('members', coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(z) - 'id'), '[]')) INTO out FROM (
        SELECT * FROM bot.members x WHERE CASE coalesce(a ->> 'filter', 'all')
          WHEN 'not_started' THEN x.lessons_started = 0 WHEN 'started' THEN x.lessons_started > 0
          WHEN 'returned' THEN x.active_days >= 2
          WHEN 'inactive' THEN x.lessons_started > 0 AND x.last_watched_at < now() - interval '7 days' ELSE true END
        ORDER BY x.joined_at DESC LIMIT n) z;
    END IF;
  ELSIF p_tool = 'list_feedback' THEN
    SELECT pg_catalog.jsonb_build_object('feedback', coalesce(pg_catalog.jsonb_agg(z), '[]')) INTO out FROM (
      SELECT p.full_name, p.phone, c.title AS course, f.ord AS lesson_number, f.rating, f.would_pay, f.did_exercise, f.body AS text, f.source, f.created_at
      FROM public.member_feedback f JOIN public.profiles p ON p.id = f.user_id LEFT JOIN public.private_courses c ON c.id = f.course_id
      ORDER BY f.created_at DESC LIMIT n) z;
  ELSIF p_tool = 'summary' THEN
    since := now() - (CASE WHEN a ->> 'days' ~ '^[0-9]{1,2}$' THEN greatest((a ->> 'days')::int, 1) ELSE 1 END) * interval '1 day';
    SELECT pg_catalog.jsonb_build_object('since', since, 'members', count(*), 'with_phone', count(x.phone), 'new_members', count(*) FILTER (WHERE x.joined_at >= since),
      'started_a_lesson', count(*) FILTER (WHERE x.lessons_started > 0), 'finished_a_lesson', count(*) FILTER (WHERE x.lessons_finished > 0),
      'came_back_another_day', count(*) FILTER (WHERE x.active_days >= 2), 'watched_in_period', count(*) FILTER (WHERE x.last_watched_at >= since),
      'new_feedback', (SELECT count(*) FROM public.member_feedback f WHERE f.created_at >= since),
      'did_an_exercise', (SELECT count(DISTINCT f.user_id) FROM public.member_feedback f WHERE f.did_exercise),
      'would_pay_yes', (SELECT count(DISTINCT f.user_id) FROM public.member_feedback f WHERE f.would_pay),
      'average_rating', (SELECT pg_catalog.round(avg(f.rating), 1) FROM public.member_feedback f)) INTO out FROM bot.members x;
  ELSE out := '{"error":"unknown_tool"}';
  END IF;

  INSERT INTO bot.calls (label, tool, member, email_hash, ok) VALUES (who, pg_catalog.left(coalesce(p_tool, ''), 40), m, eh, NOT (out ? 'error'));
  RETURN out;
END $$;

-- 8. Who may call what.
REVOKE ALL ON FUNCTION public.norm_phone(text), public.save_contact(text, text, boolean), public.has_contact(),
  public.can_open_lesson(text, integer), public.watch_ping(text, integer, integer, integer, integer),
  public.send_feedback(text, integer, integer, boolean, boolean, text), public.library_bot(text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_contact(text, text, boolean), public.has_contact(),
  public.watch_ping(text, integer, integer, integer, integer),
  public.send_feedback(text, integer, integer, boolean, boolean, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.library_bot(text, text, jsonb) TO anon;
