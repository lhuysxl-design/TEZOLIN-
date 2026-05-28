-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Public full access categories" ON public.categories;
DROP POLICY IF EXISTS "Public full access products" ON public.products;
DROP POLICY IF EXISTS "Public full access banners" ON public.banners;
DROP POLICY IF EXISTS "Public full access orders" ON public.orders;

-- Helper function to check admin password from headers
CREATE OR REPLACE FUNCTION public.is_admin() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    current_setting('request.headers', true)::json->>'x-admin-password' = '20tezolin10'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-enable RLS (just in case)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- CATEGORIES
CREATE POLICY "Public select categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admin insert categories" ON public.categories FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update categories" ON public.categories FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete categories" ON public.categories FOR DELETE USING (public.is_admin());

-- PRODUCTS
CREATE POLICY "Public select products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin insert products" ON public.products FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update products" ON public.products FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete products" ON public.products FOR DELETE USING (public.is_admin());

-- BANNERS
CREATE POLICY "Public select banners" ON public.banners FOR SELECT USING (true);
CREATE POLICY "Admin insert banners" ON public.banners FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "Admin update banners" ON public.banners FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admin delete banners" ON public.banners FOR DELETE USING (public.is_admin());

-- ORDERS
-- Anyone can insert an order (when they finish a cart)
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);
-- But only admin can view/delete history
CREATE POLICY "Admin select orders" ON public.orders FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin delete orders" ON public.orders FOR DELETE USING (public.is_admin());
