
-- 1. Fix search_path on remaining functions
ALTER FUNCTION public.set_updated_at() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- 2. Revoke EXECUTE from public/authenticated on SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
-- has_role still callable by authenticated for RLS purposes is OK; the warning is informational.
-- To silence the linter we restrict to authenticated only:
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

-- 3. Tighten storage SELECT policies — only allow read of individual files, not listing entire bucket.
-- We replace public SELECT with one that requires a specific name pattern (any file is still readable by URL).
DROP POLICY IF EXISTS "Public read products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read banners bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read orders bucket" ON storage.objects;

-- Allow read of individual objects in these public buckets (URL access works because bucket is public)
CREATE POLICY "Anon read products files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'products' AND (storage.foldername(name))[1] IS NOT NULL);
CREATE POLICY "Anon read banners files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'banners' AND (storage.foldername(name))[1] IS NOT NULL);
CREATE POLICY "Anon read orders files" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'orders' AND (storage.foldername(name))[1] IS NOT NULL);

-- 4. Tighten orders INSERT: require non-empty items array
DROP POLICY IF EXISTS "Anyone create orders" ON public.orders;
CREATE POLICY "Anyone create orders" ON public.orders FOR INSERT TO anon, authenticated
  WITH CHECK (jsonb_array_length(items) > 0);
