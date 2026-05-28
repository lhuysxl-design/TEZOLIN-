
-- 1) Make orders bucket private and restrict access
UPDATE storage.buckets SET public = false WHERE id = 'orders';

-- Drop existing permissive policies on orders bucket
DROP POLICY IF EXISTS "Anon read orders files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload to orders bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read orders files" ON storage.objects;
DROP POLICY IF EXISTS "Admins read orders files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload order files" ON storage.objects;

-- Allow anyone (including anon checkout flow) to upload to orders bucket
CREATE POLICY "Anyone upload order files"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'orders');

-- Only admins can read order files (signed URLs can still be generated server-side)
CREATE POLICY "Admins read order files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'orders' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete order files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'orders' AND public.has_role(auth.uid(), 'admin'));

-- 2) Explicit admin-only write policies on user_roles (defense-in-depth)
CREATE POLICY "Admins insert roles"
ON public.user_roles FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update roles"
ON public.user_roles FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete roles"
ON public.user_roles FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
