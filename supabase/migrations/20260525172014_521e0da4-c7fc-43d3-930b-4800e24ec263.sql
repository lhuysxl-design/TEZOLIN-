-- 1. Remove shared password bypass — is_admin() now only checks role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role);
END;
$$;

-- 2. Drop the legacy password function — no longer used
DROP FUNCTION IF EXISTS public.is_admin_password_correct();

-- 3. Restrict anonymous order-image uploads to image files only
DROP POLICY IF EXISTS "Anyone upload order images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload to orders bucket" ON storage.objects;

CREATE POLICY "Anyone upload order images"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'orders'
  AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp', 'gif')
);