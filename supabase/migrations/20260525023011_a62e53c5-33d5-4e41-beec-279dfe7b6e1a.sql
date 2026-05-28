-- Grant public access to products and banners storage
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Access Products'
    ) THEN
        CREATE POLICY "Public Access Products" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'products');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Access Banners'
    ) THEN
        CREATE POLICY "Public Access Banners" ON storage.objects FOR SELECT TO anon USING (bucket_id = 'banners');
    END IF;
END $$;

-- Also ensure authenticated users can read them
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Authenticated Access Products'
    ) THEN
        CREATE POLICY "Authenticated Access Products" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'products');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Authenticated Access Banners'
    ) THEN
        CREATE POLICY "Authenticated Access Banners" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'banners');
    END IF;
END $$;
