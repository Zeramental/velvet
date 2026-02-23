-- ============================================
-- VELVET: Subscription System Migration
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Add subscription columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS subscription_tier TEXT DEFAULT 'free' CHECK (subscription_tier IN ('free', 'gold', 'noir')),
ADD COLUMN IF NOT EXISTS subscription_started_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS image_generations_used INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS image_generations_reset_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS daily_login_streak INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_login_date DATE,
ADD COLUMN IF NOT EXISTS last_login_reward_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS total_messages_sent INTEGER DEFAULT 0;

-- 2. Create subscription_events table for audit trail
CREATE TABLE IF NOT EXISTS subscription_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  event_type TEXT NOT NULL, -- 'upgrade', 'downgrade', 'expire', 'renew', 'cancel'
  from_tier TEXT,
  to_tier TEXT,
  payment_reference TEXT, -- Paystack reference
  amount_paid INTEGER, -- in cents
  currency TEXT DEFAULT 'USD',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create daily_rewards table
CREATE TABLE IF NOT EXISTS daily_rewards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reward_date DATE NOT NULL,
  gems_awarded INTEGER NOT NULL,
  streak_day INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, reward_date)
);

-- 4. Create character_gifts table
CREATE TABLE IF NOT EXISTS character_gifts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  character_id TEXT NOT NULL,
  gift_type TEXT NOT NULL, -- 'rose', 'diamond', 'champagne', 'lingerie', 'trip'
  gems_spent INTEGER NOT NULL,
  character_reaction TEXT, -- AI-generated reaction
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create chat_reactions table  
CREATE TABLE IF NOT EXISTS chat_reactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  chat_id TEXT NOT NULL,
  message_index INTEGER NOT NULL,
  reaction TEXT NOT NULL, -- '❤️', '🔥', '😈', '😍', '💀'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, chat_id, message_index)
);

-- 6. Function to check if subscription is active
CREATE OR REPLACE FUNCTION is_subscription_active(p_user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_tier TEXT;
  v_expires TIMESTAMPTZ;
BEGIN
  SELECT subscription_tier, subscription_expires_at 
  INTO v_tier, v_expires
  FROM profiles 
  WHERE user_id = p_user_id;
  
  IF v_tier = 'free' THEN RETURN TRUE; END IF;
  IF v_expires IS NULL THEN RETURN FALSE; END IF;
  RETURN v_expires > NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Function to get effective subscription tier (checks expiry)
CREATE OR REPLACE FUNCTION get_effective_tier(p_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_tier TEXT;
  v_expires TIMESTAMPTZ;
BEGIN
  SELECT subscription_tier, subscription_expires_at 
  INTO v_tier, v_expires
  FROM profiles 
  WHERE user_id = p_user_id;
  
  IF v_tier IS NULL OR v_tier = 'free' THEN RETURN 'free'; END IF;
  IF v_expires IS NULL OR v_expires <= NOW() THEN
    -- Auto-downgrade expired subscriptions
    UPDATE profiles SET subscription_tier = 'free', subscription_expires_at = NULL WHERE user_id = p_user_id;
    RETURN 'free';
  END IF;
  RETURN v_tier;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. Function to claim daily login reward
CREATE OR REPLACE FUNCTION claim_daily_reward(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_last_date DATE;
  v_streak INTEGER;
  v_today DATE := CURRENT_DATE;
  v_gems INTEGER;
  v_already_claimed BOOLEAN;
BEGIN
  -- Check if already claimed today
  SELECT EXISTS(SELECT 1 FROM daily_rewards WHERE user_id = p_user_id AND reward_date = v_today) INTO v_already_claimed;
  IF v_already_claimed THEN
    RETURN jsonb_build_object('success', false, 'reason', 'already_claimed');
  END IF;
  
  -- Get current streak info
  SELECT last_login_date, daily_login_streak INTO v_last_date, v_streak FROM profiles WHERE user_id = p_user_id;
  
  -- Calculate streak
  IF v_last_date = v_today - INTERVAL '1 day' THEN
    v_streak := COALESCE(v_streak, 0) + 1;
  ELSE
    v_streak := 1; -- Reset streak
  END IF;
  
  -- Calculate gems: 5 base + bonus on day 7 (25 total), day 14 (50), day 30 (100)
  v_gems := 5;
  IF v_streak % 7 = 0 THEN v_gems := 25; END IF;
  IF v_streak % 14 = 0 THEN v_gems := 50; END IF;
  IF v_streak % 30 = 0 THEN v_gems := 100; END IF;
  
  -- Update profile
  UPDATE profiles SET 
    daily_login_streak = v_streak,
    last_login_date = v_today,
    last_login_reward_at = NOW(),
    gem_balance = COALESCE(gem_balance, 0) + v_gems
  WHERE user_id = p_user_id;
  
  -- Record reward
  INSERT INTO daily_rewards (user_id, reward_date, gems_awarded, streak_day) 
  VALUES (p_user_id, v_today, v_gems, v_streak);
  
  -- Record gem transaction
  INSERT INTO gem_transactions (user_id, amount, type, description, metadata)
  VALUES (p_user_id, v_gems, 'reward', 'Daily login reward (Day ' || v_streak || ')', 
    jsonb_build_object('streak_day', v_streak, 'reward_date', v_today));
  
  RETURN jsonb_build_object(
    'success', true, 
    'gems_awarded', v_gems, 
    'streak', v_streak,
    'is_bonus', v_gems > 5
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. RLS Policies
ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE character_gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription events" ON subscription_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own daily rewards" ON daily_rewards FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own gifts" ON character_gifts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own gifts" ON character_gifts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own reactions" ON chat_reactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own reactions" ON chat_reactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own reactions" ON chat_reactions FOR DELETE USING (auth.uid() = user_id);

-- 10. Indexes
CREATE INDEX IF NOT EXISTS idx_subscription_events_user ON subscription_events(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_rewards_user_date ON daily_rewards(user_id, reward_date);
CREATE INDEX IF NOT EXISTS idx_character_gifts_user ON character_gifts(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_reactions_user_chat ON chat_reactions(user_id, chat_id);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription ON profiles(subscription_tier);
