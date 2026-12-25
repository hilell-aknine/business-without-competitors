-- 021: the learner's own notes in a book course, one free page per lesson.
-- Private: owner only, and on purpose no admin policy (same as lesson_notes, 011).
CREATE TABLE IF NOT EXISTS public.private_course_notes (
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id  TEXT NOT NULL REFERENCES public.private_courses(id) ON DELETE CASCADE,
  ord        INT  NOT NULL,
  body       TEXT NOT NULL CHECK (char_length(body) <= 20000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, course_id, ord)
);

ALTER TABLE public.private_course_notes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.private_course_notes FROM anon;
REVOKE ALL ON public.private_course_notes FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON public.private_course_notes TO authenticated;

DROP POLICY IF EXISTS pc_notes_self_select ON public.private_course_notes;
CREATE POLICY pc_notes_self_select ON public.private_course_notes FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pc_notes_self_insert ON public.private_course_notes;
CREATE POLICY pc_notes_self_insert ON public.private_course_notes FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.private_course_access a WHERE a.course_id = private_course_notes.course_id AND a.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.private_courses c WHERE c.id = private_course_notes.course_id AND c.visibility = 'open')));

DROP POLICY IF EXISTS pc_notes_self_update ON public.private_course_notes;
CREATE POLICY pc_notes_self_update ON public.private_course_notes FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.private_course_access a WHERE a.course_id = private_course_notes.course_id AND a.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.private_courses c WHERE c.id = private_course_notes.course_id AND c.visibility = 'open')));
