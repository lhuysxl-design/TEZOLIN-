REVOKE EXECUTE ON FUNCTION public.is_admin_password_correct() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_password_correct() TO service_role;