-- Drop existing policies first to remove dependencies on 'approved' column
DROP POLICY IF EXISTS "Anyone can view approved reviews" ON public.reviews;
DROP POLICY IF EXISTS "Anyone can submit a review" ON public.reviews;
DROP POLICY IF EXISTS "Admins can manage all reviews" ON public.reviews;

-- Create an enum for review status if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'review_status') THEN
        CREATE TYPE review_status AS ENUM ('pending', 'approved', 'hidden');
    END IF;
END $$;

-- Add status column to reviews table
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending';

-- Migrate existing approved data (if column still exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'reviews' AND column_name = 'approved') THEN
        UPDATE public.reviews SET status = 'approved' WHERE approved = true;
        UPDATE public.reviews SET status = 'pending' WHERE approved = false;
        ALTER TABLE public.reviews DROP COLUMN approved;
    END IF;
END $$;

-- Create new policies
-- Public can view only approved reviews
CREATE POLICY "Public can view approved reviews" 
ON public.reviews FOR SELECT 
USING (status = 'approved');

-- Anyone can submit a review (it will be pending by default)
CREATE POLICY "Public can submit reviews" 
ON public.reviews FOR INSERT 
WITH CHECK (status = 'pending');

-- Authenticated users (admins) can do everything
CREATE POLICY "Admins can manage all reviews" 
ON public.reviews FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- Ensure RLS is enabled
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
