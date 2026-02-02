-- Migration: Marketing Hero Carousel System
-- Run this in your Supabase SQL editor

-- Create marketing_slides table
CREATE TABLE IF NOT EXISTS public.marketing_slides (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  headline TEXT NOT NULL, -- The main big text
  subheadline TEXT, -- Optional smaller text below it
  cta_text TEXT, -- Button text (e.g., "Get Gems Now")
  cta_url TEXT, -- Where the button links (e.g., "/settings/billing")
  image_path TEXT NOT NULL, -- Supabase Storage path for the background image
  is_active BOOLEAN DEFAULT false, -- Only show active slides
  sort_order INTEGER DEFAULT 0 -- For managing carousel sequence
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_marketing_slides_active ON public.marketing_slides(is_active, sort_order);

-- Enable RLS
ALTER TABLE public.marketing_slides ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can do everything
CREATE POLICY "Admins full access to slides"
  ON public.marketing_slides
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Policy: Public/Users can only select active slides
CREATE POLICY "Public view active slides"
  ON public.marketing_slides
  FOR SELECT USING (is_active = true);

-- Function to update updated_at
CREATE OR REPLACE FUNCTION update_marketing_slides_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
CREATE TRIGGER update_marketing_slides_updated_at
  BEFORE UPDATE ON public.marketing_slides
  FOR EACH ROW
  EXECUTE FUNCTION update_marketing_slides_updated_at();

-- Note: After running this migration, create the storage bucket:
-- 1. Go to Supabase Dashboard > Storage
-- 2. Create new bucket: "marketing-assets"
-- 3. Set it to Public
-- 4. Add policy: Allow public read access
-- 5. Add policy: Allow authenticated admins to upload/delete
