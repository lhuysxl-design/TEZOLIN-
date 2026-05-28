-- Create/Update buckets
INSERT INTO storage.buckets (id, name, public)
VALUES ('products', 'products', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('banners', 'banners', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('branding', 'branding', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public)
VALUES ('testimonials', 'testimonials', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Remove existing policies to start fresh
DROP POLICY IF EXISTS "Admins manage banners storage" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage orders storage" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Anyone upload order images" ON storage.objects;
DROP POLICY IF EXISTS "Public access to products" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage products" ON storage.objects;
DROP POLICY IF EXISTS "Public access to banners" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage banners" ON storage.objects;
DROP POLICY IF EXISTS "Public access to branding" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage branding" ON storage.objects;
DROP POLICY IF EXISTS "Public access to testimonials" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage testimonials" ON storage.objects;
DROP POLICY IF EXISTS "Public access to uploads" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can upload to uploads bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage uploads" ON storage.objects;

-- GLOBAL ADMIN POLICY (applies to all buckets)
CREATE POLICY "Admins have full access" ON storage.objects
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- PUBLIC READ POLICIES
CREATE POLICY "Public read for products" ON storage.objects FOR SELECT USING (bucket_id = 'products');
CREATE POLICY "Public read for banners" ON storage.objects FOR SELECT USING (bucket_id = 'banners');
CREATE POLICY "Public read for branding" ON storage.objects FOR SELECT USING (bucket_id = 'branding');
CREATE POLICY "Public read for testimonials" ON storage.objects FOR SELECT USING (bucket_id = 'testimonials');
CREATE POLICY "Public read for uploads" ON storage.objects FOR SELECT USING (bucket_id = 'uploads');

-- CUSTOMER UPLOAD POLICY
CREATE POLICY "Customers can upload images" ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'uploads' 
  AND (lower(storage.extension(name)) = ANY (ARRAY['jpg', 'jpeg', 'png', 'webp']))
);

-- Note: Size limit is usually enforced by the client or via a trigger on storage.objects if needed,
-- but the policy WITH CHECK on metadata can be tricky due to how Supabase handles it.
-- We will enforce size in the UI as requested.
