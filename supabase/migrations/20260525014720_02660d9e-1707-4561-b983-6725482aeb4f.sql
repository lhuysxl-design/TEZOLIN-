-- Categories table
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Products table
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    price NUMERIC(10, 2),
    images TEXT[] DEFAULT '{}',
    colors TEXT[] DEFAULT '{}',
    sizes TEXT[] DEFAULT '{}',
    models TEXT[] DEFAULT '{}',
    is_featured BOOLEAN DEFAULT false,
    is_promo BOOLEAN DEFAULT false,
    is_bestseller BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Banners table
CREATE TABLE IF NOT EXISTS public.banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT NOT NULL UNIQUE,
    title TEXT,
    subtitle TEXT,
    image_url TEXT,
    cta_label TEXT,
    cta_link TEXT,
    active BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Orders table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT,
    customer_phone TEXT,
    items JSONB DEFAULT '[]',
    message TEXT,
    total NUMERIC(10, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Allow everything for now as the app uses a custom frontend-based auth for this specific simple setup
-- In a more sensitive app, we would use Supabase Auth and stricter policies.
CREATE POLICY "Public full access categories" ON public.categories FOR ALL USING (true);
CREATE POLICY "Public full access products" ON public.products FOR ALL USING (true);
CREATE POLICY "Public full access banners" ON public.banners FOR ALL USING (true);
CREATE POLICY "Public full access orders" ON public.orders FOR ALL USING (true);

-- Ensure default categories
INSERT INTO public.categories (name, slug, sort_order) 
VALUES ('Canecas', 'canecas', 1), ('Camisetas', 'camisetas', 2), ('Kits', 'kits', 3)
ON CONFLICT (slug) DO NOTHING;

-- Ensure default banner
INSERT INTO public.banners (key, title, subtitle, active) 
VALUES ('hero', 'Presentes que marcam momentos', 'Personalizados feitos com carinho para quem você ama.', true)
ON CONFLICT (key) DO NOTHING;
