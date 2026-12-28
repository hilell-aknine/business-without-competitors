-- Turns the phone gate and the bot off. Keeps the data and the role fix on purpose.
DROP POLICY IF EXISTS pc_lessons_need_contact ON public.private_course_lessons;
REVOKE ALL ON FUNCTION public.library_bot(text, text, jsonb) FROM anon;
