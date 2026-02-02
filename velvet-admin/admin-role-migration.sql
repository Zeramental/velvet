-- Migration: Add admin role support to profiles table
-- Run this in your Supabase SQL editor

-- Add role column to profiles table if it doesn't exist
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- Create index for faster role lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Example: Promote a user to admin (replace with actual user_id or email)
-- UPDATE profiles
-- SET role = 'admin'
-- WHERE user_id = 'user-uuid-here';

-- Or by email:
-- UPDATE profiles
-- SET role = 'admin'
-- WHERE user_id IN (
--   SELECT id FROM auth.users WHERE email = 'admin@velvet.ai'
-- );
