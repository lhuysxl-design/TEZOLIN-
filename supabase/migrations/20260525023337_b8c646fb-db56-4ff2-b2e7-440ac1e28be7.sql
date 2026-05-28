-- Drop broad SELECT policies on storage.objects.
-- Public buckets still serve files via /storage/v1/object/public/<bucket>/<path>
-- without needing any RLS policy. Removing these prevents listing.
DROP POLICY IF EXISTS "Public Access Products" ON storage.objects;
DROP POLICY IF EXISTS "Public Access Banners" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Access Products" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Access Banners" ON storage.objects;
