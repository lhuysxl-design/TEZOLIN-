-- Enable RLS on products just in case
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Drop and recreate product management policy
DROP POLICY IF EXISTS "Admins manage products" ON public.products;
CREATE POLICY "Admins manage products" ON public.products 
FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Re-grant execute on has_role to authenticated users
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Fix storage policies for products bucket
-- First ensure the bucket exists (id is 'products')
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true) 
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing storage policies for products bucket to avoid conflicts
DROP POLICY IF EXISTS "Admins manage products storage" ON storage.objects;
DROP POLICY IF EXISTS "Public read products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins write products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins update products bucket" ON storage.objects;
DROP POLICY IF EXISTS "Admins delete products bucket" ON storage.objects;

-- Re-create clean storage policies
CREATE POLICY "Public read products bucket" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'products');

CREATE POLICY "Admins manage products bucket" 
ON storage.objects FOR ALL 
TO authenticated 
USING (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin')) 
WITH CHECK (bucket_id = 'products' AND public.has_role(auth.uid(), 'admin'));