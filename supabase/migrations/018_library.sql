-- ============================================================================
-- 018_library.sql
-- The library (index.html): shelf details for each private course, and a
-- private/open switch.
--
-- What changes:
--   * private_courses gets topic, kind, author, cover, visibility, sort_order.
--     Every course, existing or new, starts as visibility = 'private'.
--   * an OPEN course (and its lessons) is readable by any signed-in user, who
--     can also save progress in it. A PRIVATE course stays grant-only, exactly
--     as in 015: an admin without a grant still does not see it.
--   * set_course_visibility() flips the switch. It works only for an admin who
--     also holds a grant to that course.
--
-- What does not change: anon still has no access to any of these tables, no
-- client can write to courses, lessons or grants, and no row is deleted.
-- Closing a course again keeps the progress learners saved while it was open.
--
-- Note: a reader of an open course can read every column of its lessons,
-- tutor_grounding included. The AI teacher reads it with the learner's token.
--
-- Safe to run more than once. Keep comments ASCII-only (see 001).
-- ============================================================================

-- 1. shelf details
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS topic      TEXT;
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS kind       TEXT
  CHECK (kind IN ('book', 'course', 'podcast'));
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS author     TEXT;
-- cover: optional name of a drawn cover in js/library-home.js. Never a URL.
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS cover      TEXT
  CHECK (cover ~ '^[a-z0-9-]{1,40}$');
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS visibility TEXT NOT NULL DEFAULT 'private'
  CHECK (visibility IN ('private', 'open'));
ALTER TABLE public.private_courses ADD COLUMN IF NOT EXISTS sort_order INT  NOT NULL DEFAULT 100;

-- 2. details of the two existing courses. Only rows that have no topic yet, so
--    a second run does not undo a later edit. Visibility is not touched.
UPDATE public.private_courses
   SET topic = 'למידה ומוח', kind = 'book', author = 'ג''ים קוויק', cover = 'rings', sort_order = 20
 WHERE id = 'limitless' AND topic IS NULL;

UPDATE public.private_courses
   SET topic = 'עסקים ומכירות', kind = 'course', cover = 'steps', sort_order = 10
 WHERE id = 'sr-2026' AND topic IS NULL;

-- 3. read: an open course, or a grant
DROP POLICY IF EXISTS pc_courses_granted_select ON public.private_courses;
CREATE POLICY pc_courses_granted_select ON public.private_courses
  FOR SELECT TO authenticated
  USING (
    visibility = 'open'
    OR EXISTS (
      SELECT 1 FROM public.private_course_access a
      WHERE a.course_id = private_courses.id AND a.user_id = (SELECT auth.uid())
    )
  );

DROP POLICY IF EXISTS pc_lessons_granted_select ON public.private_course_lessons;
CREATE POLICY pc_lessons_granted_select ON public.private_course_lessons
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.private_course_access a
      WHERE a.course_id = private_course_lessons.course_id AND a.user_id = (SELECT auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.private_courses c
      WHERE c.id = private_course_lessons.course_id AND c.visibility = 'open'
    )
  );

-- 4. progress: own rows only, in a course the learner can read.
--    The select and delete policies of 015 already say "own rows" and stay.
DROP POLICY IF EXISTS pc_progress_self_insert ON public.private_course_progress;
CREATE POLICY pc_progress_self_insert ON public.private_course_progress
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      EXISTS (
        SELECT 1 FROM public.private_course_access a
        WHERE a.course_id = private_course_progress.course_id AND a.user_id = (SELECT auth.uid())
      )
      OR EXISTS (
        SELECT 1 FROM public.private_courses c
        WHERE c.id = private_course_progress.course_id AND c.visibility = 'open'
      )
    )
  );

-- 5. the switch
CREATE OR REPLACE FUNCTION public.set_course_visibility(p_course_id TEXT, p_visibility TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_visibility IS NULL OR p_visibility NOT IN ('private', 'open') THEN
    RAISE EXCEPTION 'bad visibility' USING ERRCODE = '22023';
  END IF;

  -- One answer for "not an admin", "no grant" and "no such course", so the
  -- function does not tell anyone which private courses exist.
  IF public.is_admin(auth.uid()) IS NOT TRUE
     OR NOT EXISTS (
       SELECT 1 FROM public.private_course_access a
       WHERE a.course_id = p_course_id AND a.user_id = auth.uid()
     ) THEN
    RAISE EXCEPTION 'not allowed' USING ERRCODE = '42501';
  END IF;

  UPDATE public.private_courses SET visibility = p_visibility WHERE id = p_course_id;
  RETURN p_visibility;
END;
$$;

REVOKE ALL ON FUNCTION public.set_course_visibility(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.set_course_visibility(TEXT, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.set_course_visibility(TEXT, TEXT) TO authenticated;

COMMENT ON FUNCTION public.set_course_visibility(TEXT, TEXT) IS
  'Opens a course to every signed-in user, or makes it private again. Only for an admin who holds a grant to it. See migration 018.';
