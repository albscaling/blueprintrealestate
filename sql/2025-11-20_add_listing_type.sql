-- Add listing_type to properties (sale or rent)
DO $$ BEGIN
    CREATE TYPE listing_type AS ENUM ('sale', 'rent');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- Add column with default
ALTER TABLE public.properties
ADD COLUMN IF NOT EXISTS listing_type listing_type NOT NULL DEFAULT 'sale';

-- Optional: backfill nulls if the column existed without default
UPDATE public.properties SET listing_type = 'sale' WHERE listing_type IS NULL;

-- Index for filtering
CREATE INDEX IF NOT EXISTS idx_properties_listing_type ON public.properties(listing_type);

-- Optional: if agents submit requests before approval, mirror field there too
-- DO $$ BEGIN
--     ALTER TABLE public.property_requests ADD COLUMN IF NOT EXISTS listing_type listing_type;
-- EXCEPTION WHEN duplicate_column THEN NULL;
-- END $$;
