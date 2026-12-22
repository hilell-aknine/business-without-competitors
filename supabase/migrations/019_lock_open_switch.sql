-- ============================================================================
-- 019_lock_open_switch.sql
-- Opening a course to everyone is refused while any of its lessons still holds
-- the AI teacher's source text (tutor_grounding) in the clear: a reader of an
-- open course can read that column directly. Encrypted text starts with 'enc1:'
-- (see api/_lib/grounding.js). Closing a course always works.
--
-- The same rule is kept by triggers, so it also holds for writes that do not go
-- through set_course_visibility(). Safe to run more than once. ASCII-only.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.pc_guard_open_course()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.visibility = 'open' AND EXISTS (
    SELECT 1 FROM public.private_course_lessons l
    WHERE l.course_id = NEW.id AND l.tutor_grounding <> '' AND l.tutor_grounding NOT LIKE 'enc1:%'
  ) THEN
    RAISE EXCEPTION 'teacher text is not encrypted' USING ERRCODE = '55000';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.pc_guard_open_lesson()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.tutor_grounding <> '' AND NEW.tutor_grounding NOT LIKE 'enc1:%' THEN
    -- FOR SHARE: waits for a course that is being opened at this very moment.
    PERFORM 1 FROM public.private_courses c WHERE c.id = NEW.course_id AND c.visibility = 'open' FOR SHARE;
    IF FOUND THEN
      RAISE EXCEPTION 'teacher text is not encrypted' USING ERRCODE = '55000';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.pc_guard_open_course() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.pc_guard_open_lesson() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS pc_guard_open_course ON public.private_courses;
CREATE TRIGGER pc_guard_open_course BEFORE INSERT OR UPDATE ON public.private_courses
  FOR EACH ROW EXECUTE FUNCTION public.pc_guard_open_course();

DROP TRIGGER IF EXISTS pc_guard_open_lesson ON public.private_course_lessons;
CREATE TRIGGER pc_guard_open_lesson BEFORE INSERT OR UPDATE ON public.private_course_lessons
  FOR EACH ROW EXECUTE FUNCTION public.pc_guard_open_lesson();
