DROP POLICY IF EXISTS "Anyone can submit a review" ON public.reviews;

CREATE POLICY "Anyone can submit a review"
ON public.reviews
FOR INSERT
WITH CHECK (
  approved = false
  AND rating BETWEEN 1 AND 5
  AND char_length(trim(customer_name)) BETWEEN 1 AND 100
  AND char_length(trim(comment)) BETWEEN 1 AND 2000
  AND (customer_city IS NULL OR char_length(customer_city) <= 100)
);