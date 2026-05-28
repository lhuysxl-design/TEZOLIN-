
-- Drop legacy storage policies that still reference the password function
DROP POLICY IF EXISTS "Admins manage banners storage" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage orders storage" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage products storage" ON storage.objects;

-- Replace is_admin() with role-based check
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN public.has_role(auth.uid(), 'admin');
END;
$$;

-- Recreate admin policies on tables
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" ON public.products
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage faq" ON public.faq;
CREATE POLICY "Admins manage faq" ON public.faq
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage orders" ON public.orders;
CREATE POLICY "Admins manage orders" ON public.orders
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage banners" ON public.banners;
CREATE POLICY "Admins manage banners" ON public.banners
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage site_settings with password" ON public.site_settings;
DROP POLICY IF EXISTS "Admins manage site_settings" ON public.site_settings;
CREATE POLICY "Admins manage site_settings" ON public.site_settings
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage store_settings" ON public.store_settings;
CREATE POLICY "Admins manage store_settings" ON public.store_settings
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage admin policy (products, banners, orders) using is_admin()
CREATE POLICY "Admins manage storage objects" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id IN ('products','banners','orders') AND public.is_admin())
  WITH CHECK (bucket_id IN ('products','banners','orders') AND public.is_admin());

-- Drop password-check function (now safe)
DROP FUNCTION IF EXISTS public.is_admin_password_correct();

-- Trigger to assign role on signup (first user => admin)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Tighten orders bucket: make public + size/MIME limits
UPDATE storage.buckets
SET public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg','image/png','image/webp','image/gif']
WHERE id = 'orders';

-- Replace unrestricted orders upload policy
DROP POLICY IF EXISTS "Anyone upload order files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload order images" ON storage.objects;
CREATE POLICY "Anyone upload order images" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'orders');
