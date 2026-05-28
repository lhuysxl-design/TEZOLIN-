-- 1. CRIAÇÃO DA TABELA SITE_CONTENT (Se não existir)
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section TEXT UNIQUE NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. CONFIGURAÇÃO DE BUCKETS DE STORAGE
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('products', 'products', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('banners', 'banners', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('uploads', 'uploads', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('branding', 'branding', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('testimonials', 'testimonials', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET 
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3. POLÍTICAS DE STORAGE (storage.objects)
DROP POLICY IF EXISTS "Admins have full access" ON storage.objects;
DROP POLICY IF EXISTS "Customers can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
DROP POLICY IF EXISTS "Admin Full Access" ON storage.objects;
DROP POLICY IF EXISTS "Customer Upload Access" ON storage.objects;

CREATE POLICY "Admin Full Access" 
ON storage.objects 
FOR ALL 
TO authenticated 
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public Read Access" 
ON storage.objects 
FOR SELECT 
TO public 
USING (bucket_id IN ('products', 'banners', 'branding', 'testimonials'));

CREATE POLICY "Customer Upload Access" 
ON storage.objects 
FOR INSERT 
TO public 
WITH CHECK (
  bucket_id = 'uploads' AND 
  (lower(storage.extension(name)) = ANY (ARRAY['jpg', 'jpeg', 'png', 'webp']))
);

-- 4. POLÍTICAS RLS PARA TABELAS DE CONFIGURAÇÃO
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin full access site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT TO public USING (true);
CREATE POLICY "Admin full access site_settings" ON public.site_settings FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read site_content" ON public.site_content;
DROP POLICY IF EXISTS "Admin full access site_content" ON public.site_content;
CREATE POLICY "Public read site_content" ON public.site_content FOR SELECT TO public USING (true);
CREATE POLICY "Admin full access site_content" ON public.site_content FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. POLÍTICAS PARA OUTRAS TABELAS
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select banners" ON public.banners;
DROP POLICY IF EXISTS "Admin manage banners" ON public.banners;
CREATE POLICY "Public select banners" ON public.banners FOR SELECT TO public USING (true);
CREATE POLICY "Admin manage banners" ON public.banners FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.faq ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select faq" ON public.faq;
DROP POLICY IF EXISTS "Admin manage faq" ON public.faq;
CREATE POLICY "Public select faq" ON public.faq FOR SELECT TO public USING (true);
CREATE POLICY "Admin manage faq" ON public.faq FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public select categories" ON public.categories;
DROP POLICY IF EXISTS "Admin manage categories" ON public.categories;
CREATE POLICY "Public select categories" ON public.categories FOR SELECT TO public USING (true);
CREATE POLICY "Admin manage categories" ON public.categories FOR ALL TO authenticated 
USING (public.has_role(auth.uid(), 'admin')) 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. GRANTS DE PERMISSÃO
GRANT ALL ON public.site_settings TO authenticated;
GRANT SELECT ON public.site_settings TO anon;
GRANT ALL ON public.site_content TO authenticated;
GRANT SELECT ON public.site_content TO anon;
GRANT ALL ON public.banners TO authenticated;
GRANT SELECT ON public.banners TO anon;
GRANT ALL ON public.faq TO authenticated;
GRANT SELECT ON public.faq TO anon;
GRANT ALL ON public.categories TO authenticated;
GRANT SELECT ON public.categories TO anon;
GRANT ALL ON public.products TO authenticated;
GRANT SELECT ON public.products TO anon;
GRANT ALL ON public.reviews TO authenticated;
GRANT SELECT ON public.reviews TO anon;
