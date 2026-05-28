-- Drop existing functions to avoid parameter name mismatch errors
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role) CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.is_admin_password_correct() CASCADE;

-- Now recreate them correctly
-- 1. Create has_role function
CREATE OR REPLACE FUNCTION public.has_role(user_id uuid, role_to_check public.app_role)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_roles.user_id = has_role.user_id
    AND user_roles.role = has_role.role_to_check
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Create is_admin_password_correct function
CREATE OR REPLACE FUNCTION public.is_admin_password_correct()
RETURNS boolean AS $$
DECLARE
  admin_pass TEXT;
BEGIN
  -- Try to get the x-admin-password header
  BEGIN
    admin_pass := current_setting('request.headers', true)::json->>'x-admin-password';
  EXCEPTION WHEN OTHERS THEN
    admin_pass := NULL;
  END;
  
  -- Return true if the password matches
  RETURN admin_pass = '20tezolin10';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 3. Create is_admin function (main RLS helper)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  -- Check if they are a logged-in admin in the user_roles table
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN true;
  END IF;

  -- Also allow access via the password header
  RETURN public.is_admin_password_correct();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 4. Grant execute permissions
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin_password_correct() TO anon, authenticated, service_role;
