"use client";

import { useState, useEffect, useCallback } from 'react';
import { 
  getUserSubscription, 
  getSubscriptionFromServer, 
  type UserSubscription, 
  type SubscriptionTier,
  TIER_FEATURES 
} from '@/app/lib/subscription';

export function useSubscription() {
  const [subscription, setSubscription] = useState<UserSubscription>(() => getUserSubscription());
  const [loading, setLoading] = useState(true);

  // Fetch from server on mount
  useEffect(() => {
    getSubscriptionFromServer()
      .then(setSubscription)
      .finally(() => setLoading(false));
  }, []);

  // Refresh from server
  const refresh = useCallback(async () => {
    setLoading(true);
    const sub = await getSubscriptionFromServer();
    setSubscription(sub);
    setLoading(false);
    return sub;
  }, []);

  // Upgrade subscription via API
  const upgrade = useCallback(async (tier: SubscriptionTier, paymentReference?: string) => {
    const res = await fetch('/api/subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier, paymentReference }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await refresh();
    return data;
  }, [refresh]);

  // Claim daily reward
  const claimDailyReward = useCallback(async () => {
    const res = await fetch('/api/daily-reward', { method: 'POST' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    if (data.success) await refresh();
    return data;
  }, [refresh]);

  // Feature checks
  const features = TIER_FEATURES[subscription.tier];
  const canGenerateImages = features.imageGenerationsPerMonth !== 0 && 
    (features.imageGenerationsPerMonth === -1 || subscription.imageGenerationsUsed < features.imageGenerationsPerMonth);
  const canUseSpicyMode = features.hasSpicyMode;
  const canUseVoiceNotes = features.hasVoiceNotes;
  const canUseScenarioDice = features.hasScenarioDice;
  const canAccessGallery = features.hasGallery;

  return {
    subscription,
    loading,
    refresh,
    upgrade,
    claimDailyReward,
    tier: subscription.tier,
    features,
    canGenerateImages,
    canUseSpicyMode,
    canUseVoiceNotes,
    canUseScenarioDice,
    canAccessGallery,
    isGold: subscription.tier === 'gold' || subscription.tier === 'noir',
    isNoir: subscription.tier === 'noir',
    isPaid: subscription.tier !== 'free',
  };
}
