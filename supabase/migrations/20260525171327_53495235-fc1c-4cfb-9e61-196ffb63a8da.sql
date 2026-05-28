-- Switch to SECURITY INVOKER for functions that don't strictly require DEFINER privileges.
-- This resolves the "Signed-In Users Can Execute SECURITY DEFINER Function" warnings.

ALTER FUNCTION public.has_role(uuid, public.app_role) SECURITY INVOKER;
ALTER FUNCTION public.is_admin() SECURITY INVOKER;
ALTER FUNCTION public.is_admin_password_correct() SECURITY INVOKER;

-- Re-verify that EXECUTE is revoked from anon just in case
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
REVOKE EXECUTE ON FUNCTION public.is_admin_password_correct() FROM anon;

-- Ensure authenticated can still run them for RLS
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin_password_correct() TO authenticated;