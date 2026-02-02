"use client";

import React, { useState, useEffect } from "react";
import { CreditCard, Check, Crown, Zap, Sparkles, Image as ImageIcon, Lock, ExternalLink, RefreshCw, Gem } from "lucide-react";
import { getUserSubscription, saveUserSubscription, type SubscriptionTier, TIER_LIMITS } from "@/app/lib/subscription";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { TopUpModal } from "@/app/components/top-up-modal";

export default function BillingSettingsPage() {
  const [subscription, setSubscription] = useState(() => getUserSubscription());
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [gemBalance, setGemBalance] = useState<number | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadGemBalance();
    
    // Check for successful purchase from URL params
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
      // Reload balance after successful purchase
      setTimeout(loadGemBalance, 2000);
    }
  }, []);

  async function loadGemBalance() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setGemBalance(null);
        setIsLoadingBalance(false);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('gem_balance')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error loading gem balance:', error);
        setGemBalance(0);
      } else {
        setGemBalance(data?.gem_balance ?? 0);
      }
    } catch (error) {
      console.error('Error in loadGemBalance:', error);
      setGemBalance(0);
    } finally {
      setIsLoadingBalance(false);
    }
  }

  const handleUpgrade = async (tier: SubscriptionTier) => {
    setIsUpgrading(true);
    try {
      // In production, this would integrate with Stripe/LemonSqueezy
      // For now, simulate upgrade
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newSubscription = {
        tier: tier,
        imageGenerationsUsed: 0,
        imageGenerationsLimit: TIER_LIMITS[tier].imageGenerations,
        galleryImagesCount: 0,
        galleryLimit: TIER_LIMITS[tier].galleryLimit,
        createdAt: Date.now(),
        expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
      };
      
      saveUserSubscription(newSubscription);
      setSubscription(newSubscription);
      
      // Trigger referral reward if this is the user's first purchase
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          // Check if user was referred and hasn't been rewarded yet
          const { data: profile } = await supabase
            .from("profiles")
            .select("referred_by")
            .eq("user_id", user.id)
            .single();
          
          if (profile?.referred_by) {
            // Check if referral reward has already been processed
            const { data: referral } = await supabase
              .from("referrals")
              .select("status")
              .eq("referred_user_id", user.id)
              .single();
            
            if (referral && referral.status === "pending") {
              // Trigger referral reward
              await fetch("/api/referrals/reward", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  referred_user_id: user.id,
                }),
              });
            }
          }
        }
      } catch (referralError) {
        console.error("Error processing referral reward:", referralError);
        // Don't block upgrade if referral reward fails
      }
      
      alert(`Upgraded to ${tier === 'gold' ? 'Velvet Gold' : 'Velvet Noir'}! (Demo mode - no payment processed)`);
    } catch (error) {
      console.error("Upgrade error:", error);
      alert("Failed to upgrade. Please try again.");
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleManageSubscription = () => {
    // In production, this would link to Stripe Customer Portal
    window.open("https://billing.stripe.com/p/login", "_blank");
  };

  const handleRestorePurchases = () => {
    // Mobile: Restore in-app purchases
    alert("Restore Purchases functionality would be implemented here for mobile apps");
  };

  const getCreditsRemaining = () => {
    if (subscription.tier === 'free') return 0;
    const used = subscription.imageGenerationsUsed || 0;
    const limit = subscription.imageGenerationsLimit || 0;
    return Math.max(0, limit - used);
  };

  const getCreditsProgress = () => {
    if (subscription.tier === 'free') return 0;
    const used = subscription.imageGenerationsUsed || 0;
    const limit = subscription.imageGenerationsLimit || 0;
    return limit > 0 ? (used / limit) * 100 : 0;
  };

  const getRenewalDate = () => {
    if (subscription.tier === 'free' || !subscription.expiresAt) return null;
    return new Date(subscription.expiresAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Billing & Subscription</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage your subscription, credits, and payment methods
        </p>
      </div>

      {/* Gem Balance Card */}
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/10 to-pink-600/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30">
              <Gem className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Velvet Gems</h2>
              <p className="text-sm text-zinc-400">Pay-as-you-go currency</p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500"
          >
            <Gem className="h-4 w-4" />
            Top Up
          </button>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline gap-2">
            {isLoadingBalance ? (
              <span className="text-3xl font-bold text-white">...</span>
            ) : (
              <>
                <span className="text-3xl font-bold text-white">{gemBalance ?? 0}</span>
                <span className="text-sm text-zinc-400">gems</span>
              </>
            )}
          </div>
          <p className="text-xs text-zinc-500 mt-2">
            💎 1 Gem = 1 Message | 5 Gems = 1 Image Generation
          </p>
        </div>
      </div>

      <TopUpModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        currentBalance={gemBalance ?? 0}
        onPurchaseComplete={loadGemBalance}
      />

      {/* Current Status Card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white mb-1">Current Plan</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                subscription.tier === 'free' 
                  ? 'bg-zinc-800 text-zinc-300'
                  : subscription.tier === 'gold'
                  ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                  : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              }`}>
                {subscription.tier === 'free' && 'Free'}
                {subscription.tier === 'gold' && (
                  <>
                    <Crown className="h-3 w-3" />
                    Velvet Gold
                  </>
                )}
                {subscription.tier === 'noir' && (
                  <>
                    <Crown className="h-3 w-3" />
                    Velvet Noir
                  </>
                )}
              </span>
            </div>
          </div>
          {subscription.tier !== 'free' && (
            <button
              onClick={handleManageSubscription}
              className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition"
            >
              <ExternalLink className="h-4 w-4" />
              Manage Subscription
            </button>
          )}
        </div>

        {/* Credits Remaining */}
        {subscription.tier !== 'free' && (
          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Credits Remaining</span>
              <span className="font-semibold text-white">
                {getCreditsRemaining()} / {subscription.imageGenerationsLimit || 0}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                style={{ width: `${100 - getCreditsProgress()}%` }}
              />
            </div>
          </div>
        )}

        {/* Renewal Date */}
        {getRenewalDate() && (
          <div className="mt-4 text-sm text-zinc-400">
            Renewal Date: <span className="text-zinc-200 font-medium">{getRenewalDate()}</span>
          </div>
        )}

        {/* Restore Purchases (Mobile) */}
        <div className="mt-4 md:hidden">
          <button
            onClick={handleRestorePurchases}
            className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition w-full"
          >
            <RefreshCw className="h-4 w-4" />
            Restore Purchases
          </button>
        </div>
      </div>

      {/* Upgrade UI (If Free) */}
      {subscription.tier === 'free' && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Upgrade Your Plan</h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            {/* Gold Plan */}
            <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/5 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Crown className="h-5 w-5 text-yellow-400" />
                <h3 className="text-lg font-semibold text-white">Velvet Gold</h3>
              </div>
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">$19.99</span>
                  <span className="text-sm text-zinc-400">/month</span>
                </div>
              </div>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                  Unlimited Chat
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                  50 Image Generations/month
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                  Rizz Coach (Spicy Mode)
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                  Private Gallery (20 images)
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-yellow-400 flex-shrink-0" />
                  Unlimited Memory
                </li>
              </ul>
              <button
                onClick={() => handleUpgrade('gold')}
                disabled={isUpgrading}
                className="w-full rounded-xl bg-gradient-to-r from-yellow-500 to-amber-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(234,179,8,0.5)] transition hover:from-yellow-400 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpgrading ? "Processing..." : "Upgrade to Gold"}
              </button>
            </div>

            {/* Noir Plan */}
            <div className="rounded-2xl border border-purple-500/50 bg-purple-500/10 p-6 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 text-xs font-medium text-white">
                Most Popular
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Crown className="h-5 w-5 text-purple-400" />
                <h3 className="text-lg font-semibold text-white">Velvet Noir</h3>
              </div>
              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-white">$39.99</span>
                  <span className="text-sm text-zinc-400">/month</span>
                </div>
              </div>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Everything in Gold
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Unlimited Image Generations
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Voice Notes
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Scenario Dice
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Visual DNA
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check className="h-4 w-4 text-purple-400 flex-shrink-0" />
                  Nightly Character Access
                </li>
              </ul>
              <button
                onClick={() => handleUpgrade('noir')}
                disabled={isUpgrading}
                className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUpgrading ? "Processing..." : "Upgrade to Noir"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoices Section (If Paid) */}
      {subscription.tier !== 'free' && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Invoices</h2>
          <p className="text-sm text-zinc-400 mb-4">
            View and download your billing history
          </p>
          <button
            onClick={handleManageSubscription}
            className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition"
          >
            <CreditCard className="h-4 w-4" />
            View Invoices
          </button>
        </div>
      )}
    </div>
  );
}
