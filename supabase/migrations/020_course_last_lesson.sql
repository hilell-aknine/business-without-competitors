-- 020: the lesson a learner last opened in each course, kept in the account
-- so "continue" works across devices. One row per user and course.
CREATE TABLE IF NOT EXISTS public.private_course_last (
  user_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id  TEXT NOT NULL REFERENCES public.private_courses(id) ON DELETE CASCADE,
  ord        INT  NOT NULL,
  at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, course_id)
);

ALTER TABLE public.private_course_last ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.private_course_last FROM anon;
REVOKE ALL ON public.private_course_last FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON public.private_course_last TO authenticated;

DROP POLICY IF EXISTS pc_last_self_select ON public.private_course_last;
CREATE POLICY pc_last_self_select ON public.private_course_last FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Writing follows the same gate as progress: own row, and a course the user may open.
DROP POLICY IF EXISTS pc_last_self_insert ON public.private_course_last;
CREATE POLICY pc_last_self_insert ON public.private_course_last FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.private_course_access a WHERE a.course_id = private_course_last.course_id AND a.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.private_courses c WHERE c.id = private_course_last.course_id AND c.visibility = 'open')));

DROP POLICY IF EXISTS pc_last_self_update ON public.private_course_last;
CREATE POLICY pc_last_self_update ON public.private_course_last FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()) AND (
    EXISTS (SELECT 1 FROM public.private_course_access a WHERE a.course_id = private_course_last.course_id AND a.user_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.private_courses c WHERE c.id = private_course_last.course_id AND c.visibility = 'open')));
