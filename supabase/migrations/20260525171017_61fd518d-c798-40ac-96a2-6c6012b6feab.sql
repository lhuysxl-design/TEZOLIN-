-- Re-enable RLS correctly
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh and avoid conflicts
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
DROP POLICY IF EXISTS "Public read products" ON public.products;

-- Public read access
CREATE POLICY "Public read products" ON public.products 
FOR SELECT TO anon, authenticated 
USING (true);

-- Admin full access
CREATE POLICY "Admins manage products" ON public.products 
FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Ensure the function is accessible to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- Fix Storage Policies
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop and recreate storage policies for consistency
DROP POLICY IF EXISTS "Public read products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins manage products storage" ON storage.objects;

CREATE POLICY "Public read products bucket" 
ON storage.objects FOR SELECT 
TO anon, authenticated 
USING (bucket_id = 'products');

CREATE POLICY "Admins manage products bucket" 
ON storage.objects FOR ALL 
TO authenticated 
USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin')) 
WITH CHECK (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));