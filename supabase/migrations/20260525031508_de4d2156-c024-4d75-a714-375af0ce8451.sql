-- Ensure storage policies are correctly set for admin management

-- Banners
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins manage banners storage') THEN
        CREATE POLICY "Admins manage banners storage" ON storage.objects FOR ALL TO authenticated 
        USING (bucket_id = 'banners' AND public.is_admin())
        WITH CHECK (bucket_id = 'banners' AND public.is_admin());
    END IF;
END $$;

-- Products
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins manage products storage') THEN
        CREATE POLICY "Admins manage products storage" ON storage.objects FOR ALL TO authenticated 
        USING (bucket_id = 'products' AND public.is_admin())
        WITH CHECK (bucket_id = 'products' AND public.is_admin());
    END IF;
END $$;

-- Orders
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins manage orders storage') THEN
        CREATE POLICY "Admins manage orders storage" ON storage.objects FOR ALL TO authenticated 
        USING (bucket_id = 'orders' AND public.is_admin())
        WITH CHECK (bucket_id = 'orders' AND public.is_admin());
    END IF;
END $$;

-- Public Read access
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read banners') THEN
        CREATE POLICY "Public read banners" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'banners');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read products') THEN
        CREATE POLICY "Public read products" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'products');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read orders') THEN
        CREATE POLICY "Public read orders" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'orders');
    END IF;
END $$;
