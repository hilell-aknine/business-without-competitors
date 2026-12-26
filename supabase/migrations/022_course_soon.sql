-- ============================================================================
-- 022_course_soon.sql
-- "Coming soon": a course whose films are not all ready stays on the shelf with
-- a lock. Its card (private_courses) is still readable; its lessons are not,
-- unless the account holds a personal grant (private_course_access).
-- Enforced here, so a direct call to the tables gets nothing either. The AI
-- teacher reads the lesson with the learner's own token, so it is covered.
--
-- Open a course:  UPDATE public.private_courses SET soon = false WHERE id = '...';
-- Needs 015, 018 and the guest functions. Safe to run more than once. ASCII-only.
-- ============================================================================
BEGIN;

ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS soon boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS pc_lessons_granted_select ON public.private_course_lessons;
CREATE POLICY pc_lessons_granted_select ON public.private_course_lessons
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.private_course_access a
             WHERE a.course_id = private_course_lessons.course_id AND a.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.private_courses c
                WHERE c.id = private_course_lessons.course_id AND c.visibility = 'open' AND NOT c.soon)
  );

-- The visitor's shelf also says which books are locked (new column, so drop first).
DROP FUNCTION IF EXISTS public.guest_open_shelf();
CREATE FUNCTION public.guest_open_shelf()
RETURNS TABLE (id text, title text, subtitle text, kind text, author text, topic text,
               cover text, sort_order int, lesson_count int, hook text, soon boolean)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT c.id, c.title, c.subtitle, c.kind, c.author, c.topic, c.cover, c.sort_order,
         (SELECT count(*)::int FROM public.private_course_lessons n WHERE n.course_id = c.id),
         CASE WHEN NOT c.soon AND pg_catalog.jsonb_typeof(f.workbook -> 'hook') = 'string' THEN f.workbook ->> 'hook' END,
         c.soon
    FROM public.private_courses c
    CROSS JOIN LATERAL (
      SELECT l.workbook FROM public.private_course_lessons l
       WHERE l.course_id = c.id ORDER BY l.ord LIMIT 1
    ) f
   WHERE c.visibility = 'open'
   ORDER BY c.created_at;
$$;
REVOKE ALL ON FUNCTION public.guest_open_shelf() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guest_open_shelf() TO anon;

-- The first lesson of a locked course is not given to a visitor.
create or replace function public.guest_first_lesson(p_course_id text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'course', pg_catalog.jsonb_build_object(
      'id', c.id, 'title', c.title, 'subtitle', c.subtitle, 'kind', c.kind, 'author', c.author,
      'visibility', c.visibility,
      'lesson_count', (select count(*) from public.private_course_lessons n where n.course_id = c.id)),
    'lesson', pg_catalog.jsonb_build_object(
      'ord', l.ord, 'stage_ord', l.stage_ord, 'module_ord', l.module_ord,
      -- the names of the part this one lesson sits in (the breadcrumb)
      'stage_title', (
        select s ->> 'title'
          from pg_catalog.jsonb_array_elements(case when pg_catalog.jsonb_typeof(c.structure) = 'array' then c.structure else '[]'::jsonb end) s
         where s ->> 'ord' = l.stage_ord::text limit 1),
      'module_title', (
        select m ->> 'title'
          from pg_catalog.jsonb_array_elements(case when pg_catalog.jsonb_typeof(c.structure) = 'array' then c.structure else '[]'::jsonb end) s
          cross join lateral pg_catalog.jsonb_array_elements(case when pg_catalog.jsonb_typeof(s -> 'modules') = 'array' then s -> 'modules' else '[]'::jsonb end) m
         where s ->> 'ord' = l.stage_ord::text and m ->> 'ord' = l.module_ord::text limit 1),
      'title', l.title, 'video_type', l.video_type, 'video_id', l.video_id, 'video_hash', l.video_hash,
      'content_status', l.content_status, 'summary', l.summary, 'key_points', l.key_points,
      'practice_questions', l.practice_questions,
      'workbook', case when pg_catalog.jsonb_typeof(l.workbook) = 'object' then (
        select coalesce(pg_catalog.jsonb_object_agg(w.key, w.value), '{}'::jsonb)
          from pg_catalog.jsonb_each(l.workbook) w
         where w.key in ('today', 'intro', 'exercises', 'reflection')) end))
    from public.private_courses c
    cross join lateral (
      select x.* from public.private_course_lessons x
       where x.course_id = c.id order by x.ord limit 1
    ) l
   where c.id = p_course_id and c.visibility = 'open' and not c.soon;
$$;
REVOKE ALL ON FUNCTION public.guest_first_lesson(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guest_first_lesson(text) TO anon;

NOTIFY pgrst, 'reload schema';
COMMIT;
