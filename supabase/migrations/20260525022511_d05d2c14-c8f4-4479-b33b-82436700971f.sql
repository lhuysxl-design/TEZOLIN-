
-- Make orders bucket private (may contain customer-uploaded files)
UPDATE storage.buckets SET public = false WHERE id = 'orders';

-- Remove broad public SELECT policies. Public buckets (products, banners)
-- serve files via direct CDN URL without needing a SELECT policy on storage.objects,
-- which prevents anonymous listing of bucket contents.
DROP POLICY IF EXISTS "Public Access Orders" ON storage.objects;
DROP POLICY IF EXISTS "Public Access Products" ON storage.objects;
DROP POLICY IF EXISTS "Anon read banners files" ON storage.objects;
DROP POLICY IF EXISTS "Anon read products files" ON storage.objects;
