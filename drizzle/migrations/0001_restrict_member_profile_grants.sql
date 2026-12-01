REVOKE ALL ON TABLE public.profiles FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.profiles FROM authenticated;
GRANT SELECT, INSERT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name, mobile, goal, experience_level, preferred_time, selected_plan) ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;