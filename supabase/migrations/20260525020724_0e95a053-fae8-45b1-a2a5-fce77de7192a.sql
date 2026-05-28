-- 1. Ensure the is_admin_password_correct function exists and has correct permissions
CREATE OR REPLACE FUNCTION public.is_admin_password_correct()
RETURNS BOOLEAN AS $$
DECLARE
  req_headers JSON;
  admin_pass TEXT;
BEGIN
  -- Get headers from the current request setting
  -- Use coalesce to avoid null if the setting isn't present
  admin_pass := current_setting('request.headers', true)::json->>'x-admin-password';
  
  -- Check if the password matches
  RETURN admin_pass = '20tezolin10';
EXCEPTION WHEN OTHERS THEN
  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant permissions back to anon and authenticated so they can trigger the RLS check
GRANT EXECUTE ON FUNCTION public.is_admin_password_correct() TO anon, authenticated, service_role;

-- 2. Update is_admin() to be a wrapper around is_admin_password_correct()
-- This ensures that any policies using is_admin() also work with the password header
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN public.is_admin_password_correct();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

-- 3. Clean up and standardize policies for products
DROP POLICY IF EXISTS "Admin insert products" ON public.products;
DROP POLICY IF EXISTS "Admin update products" ON public.products;
DROP POLICY IF EXISTS "Admin delete products" ON public.products;
DROP POLICY IF EXISTS "Admins manage products with password" ON public.products;
DROP POLICY IF EXISTS "Public select products" ON public.products;

CREATE POLICY "Public select products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admins manage products" ON public.products FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 4. Clean up and standardize policies for categories
DROP POLICY IF EXISTS "Admin insert categories" ON public.categories;
DROP POLICY IF EXISTS "Admin update categories" ON public.categories;
DROP POLICY IF EXISTS "Admin delete categories" ON public.categories;
DROP POLICY IF EXISTS "Admins manage categories with password" ON public.categories;
DROP POLICY IF EXISTS "Public select categories" ON public.categories;

CREATE POLICY "Public select categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admins manage categories" ON public.categories FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 5. Clean up and standardize policies for banners
DROP POLICY IF EXISTS "Admin insert banners" ON public.banners;
DROP POLICY IF EXISTS "Admin update banners" ON public.banners;
DROP POLICY IF EXISTS "Admin delete banners" ON public.banners;
DROP POLICY IF EXISTS "Admins manage banners with password" ON public.banners;
DROP POLICY IF EXISTS "Public select banners" ON public.banners;

CREATE POLICY "Public select banners" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Admins manage banners" ON public.banners FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 6. Clean up and standardize policies for FAQ
DROP POLICY IF EXISTS "Admin gerencia FAQ" ON public.faq;
DROP POLICY IF EXISTS "FAQ visível para todos" ON public.faq;

CREATE POLICY "Public select faq" ON public.faq FOR SELECT USING (true);
CREATE POLICY "Admins manage faq" ON public.faq FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 7. Clean up and standardize policies for store_settings
DROP POLICY IF EXISTS "Admin gerencia configurações" ON public.store_settings;
DROP POLICY IF EXISTS "Configurações visíveis para todos" ON public.store_settings;

CREATE POLICY "Public select store_settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Admins manage store_settings" ON public.store_settings FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 8. Clean up and standardize policies for orders
DROP POLICY IF EXISTS "Admin select orders" ON public.orders;
DROP POLICY IF EXISTS "Admin delete orders" ON public.orders;
DROP POLICY IF EXISTS "Admins manage orders with password" ON public.orders;
DROP POLICY IF EXISTS "Anyone create orders" ON public.orders;

CREATE POLICY "Anyone create orders" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (jsonb_array_length(items) > 0);
CREATE POLICY "Admins manage orders" ON public.orders FOR ALL TO anon, authenticated USING (public.is_admin_password_correct()) WITH CHECK (public.is_admin_password_correct());

-- 9. Fix Storage Policies (ensuring the buckets are managed correctly)
DO $$
BEGIN
    -- We'll just ensure policies exist for the main buckets
    -- Products
    DROP POLICY IF EXISTS "Admins manage products storage with password" ON storage.objects;
    CREATE POLICY "Admins manage products storage" ON storage.objects FOR ALL TO anon, authenticated 
    USING (bucket_id = 'products' AND public.is_admin_password_correct())
    WITH CHECK (bucket_id = 'products' AND public.is_admin_password_correct());
    
    -- Banners
    DROP POLICY IF EXISTS "Admins manage banners storage with password" ON storage.objects;
    CREATE POLICY "Admins manage banners storage" ON storage.objects FOR ALL TO anon, authenticated 
    USING (bucket_id = 'banners' AND public.is_admin_password_correct())
    WITH CHECK (bucket_id = 'banners' AND public.is_admin_password_correct());
    
    -- Orders
    DROP POLICY IF EXISTS "Admins manage orders storage with password" ON storage.objects;
    CREATE POLICY "Admins manage orders storage" ON storage.objects FOR ALL TO anon, authenticated 
    USING (bucket_id = 'orders' AND public.is_admin_password_correct())
    WITH CHECK (bucket_id = 'orders' AND public.is_admin_password_correct());
END $$;
