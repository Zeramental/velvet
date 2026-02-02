-- Add preferred_style column to profiles table for onboarding funnel personalization
-- Run this in your Supabase SQL editor

ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS preferred_style TEXT;

COMMENT ON COLUMN profiles.preferred_style IS 'User preferred character style from signup: anime, realistic, or fantasy';
