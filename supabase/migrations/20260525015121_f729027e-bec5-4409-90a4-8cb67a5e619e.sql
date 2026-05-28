-- Correct is_admin search_path
ALTER FUNCTION public.is_admin() SET search_path = public;

-- Granting execute to anon/authenticated is necessary for RLS to work properly 
-- when these roles perform the queries.
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
