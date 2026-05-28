-- Ensure buckets are public
UPDATE storage.buckets SET public = true WHERE id IN ('products', 'orders');

-- Add public access policies if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Products'
    ) THEN
        CREATE POLICY "Public Access Products" ON storage.objects FOR SELECT USING (bucket_id = 'products');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Orders'
    ) THEN
        CREATE POLICY "Public Access Orders" ON storage.objects FOR SELECT USING (bucket_id = 'orders');
    END IF;
END
$$;