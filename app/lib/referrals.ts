// Referral system utilities

import { createClient } from "@/utils/supabase/client";

/**
 * Get user's referral code
 */
export async function getUserReferralCode(): Promise<string | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("referral_code")
      .eq("user_id", user.id)
      .single();

    return profile?.referral_code || null;
  } catch (error) {
    console.error("Error getting referral code:", error);
    return null;
  }
}

/**
 * Get referral statistics for current user
 */
export async function getReferralStats(): Promise<{
  friendsInvited: number;
  creditsEarned: number;
  pendingRewards: number;
}> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { friendsInvited: 0, creditsEarned: 0, pendingRewards: 0 };
    }

    const { data: referrals } = await supabase
      .from("referrals")
      .select("*")
      .eq("referrer_id", user.id);

    if (!referrals) {
      return { friendsInvited: 0, creditsEarned: 0, pendingRewards: 0 };
    }

    const friendsInvited = referrals.length;
    const creditsEarned = referrals
      .filter((r) => r.status === "rewarded")
      .reduce((sum, r) => sum + (r.reward_amount || 0), 0);
    const pendingRewards = referrals
      .filter((r) => r.status === "converted")
      .length;

    return {
      friendsInvited,
      creditsEarned,
      pendingRewards,
    };
  } catch (error) {
    console.error("Error getting referral stats:", error);
    return { friendsInvited: 0, creditsEarned: 0, pendingRewards: 0 };
  }
}

/**
 * Check if current user was referred
 */
export async function checkIfReferred(): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return false;

    const { data: profile } = await supabase
      .from("profiles")
      .select("referred_by")
      .eq("user_id", user.id)
      .single();

    return !!profile?.referred_by;
  } catch (error) {
    console.error("Error checking if referred:", error);
    return false;
  }
}
