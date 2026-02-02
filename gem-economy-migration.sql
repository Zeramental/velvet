-- Migration: Velvet Gems Token Economy
-- Run this in your Supabase SQL editor

-- Add gem_balance column to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS gem_balance INTEGER DEFAULT 10 CHECK (gem_balance >= 0);

-- Create transactions table for gem purchases and usage tracking
CREATE TABLE IF NOT EXISTS gem_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- Positive for purchases/rewards, negative for usage
  type TEXT NOT NULL CHECK (type IN ('purchase', 'usage', 'reward', 'refund')),
  provider_id TEXT, -- Stripe Payment Intent ID or other payment provider ID
  description TEXT, -- Human-readable description (e.g., "Chat message", "Image generation", "Pouch purchase")
  metadata JSONB DEFAULT '{}'::jsonb, -- Additional data (character_id, chat_id, etc.)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_gem_transactions_user_id ON gem_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_gem_transactions_created_at ON gem_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gem_transactions_type ON gem_transactions(type);
CREATE INDEX IF NOT EXISTS idx_gem_transactions_provider_id ON gem_transactions(provider_id);

-- Row Level Security (RLS) Policies
ALTER TABLE gem_transactions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own transactions
CREATE POLICY "Users can view their own transactions"
  ON gem_transactions FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own usage transactions (for tracking)
-- Note: Purchase transactions should be inserted by server-side code only
CREATE POLICY "Users can insert their own usage transactions"
  ON gem_transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id AND type = 'usage');

-- Function to deduct gems and create transaction record atomically
CREATE OR REPLACE FUNCTION deduct_gems(
  p_user_id UUID,
  p_amount INTEGER,
  p_type TEXT DEFAULT 'usage',
  p_description TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS BOOLEAN AS $$
DECLARE
  current_balance INTEGER;
BEGIN
  -- Get current balance
  SELECT gem_balance INTO current_balance
  FROM profiles
  WHERE user_id = p_user_id;

  -- Check if user exists
  IF current_balance IS NULL THEN
    RAISE EXCEPTION 'User profile not found';
  END IF;

  -- Check if sufficient balance (for usage only)
  IF p_type = 'usage' AND current_balance < ABS(p_amount) THEN
    RETURN FALSE;
  END IF;

  -- Update balance
  UPDATE profiles
  SET gem_balance = gem_balance - ABS(p_amount)
  WHERE user_id = p_user_id;

  -- Create transaction record
  INSERT INTO gem_transactions (user_id, amount, type, description, metadata)
  VALUES (p_user_id, -ABS(p_amount), p_type, p_description, p_metadata);

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add gems (for purchases, rewards, refunds)
CREATE OR REPLACE FUNCTION add_gems(
  p_user_id UUID,
  p_amount INTEGER,
  p_type TEXT DEFAULT 'purchase',
  p_provider_id TEXT DEFAULT NULL,
  p_description TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS BOOLEAN AS $$
BEGIN
  -- Update balance
  UPDATE profiles
  SET gem_balance = gem_balance + ABS(p_amount)
  WHERE user_id = p_user_id;

  -- Create transaction record
  INSERT INTO gem_transactions (user_id, amount, type, provider_id, description, metadata)
  VALUES (p_user_id, ABS(p_amount), p_type, p_provider_id, p_description, p_metadata);

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
