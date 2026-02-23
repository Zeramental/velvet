"use client";

import React, { useState } from "react";
import { Check, Lock, Sparkles, Image as ImageIcon, Mic, Dice6, Crown, Gem, Flame, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useSubscription } from "@/app/hooks/use-subscription";
import type { SubscriptionTier } from "@/app/lib/subscription";

export default function PricingPage() {
  const { tier: currentTier, upgrade, loading } = useSubscription();
  const [upgrading, setUpgrading] = useState<string | null>(null);

  const handleUpgrade = async (tier: SubscriptionTier) => {
    if (tier === 'free' || tier === currentTier) return;
    setUpgrading(tier);
    try {
      // TODO: Integrate Paystack payment flow here
      // For now, upgrade directly (demo mode)
      await upgrade(tier);
      alert(`Upgraded to ${tier === 'gold' ? 'Velvet Gold' : 'Velvet Noir'}! (Demo mode — payment integration coming soon)`);
    } catch (err: any) {
      alert('Upgrade failed: ' + err.message);
    } finally {
      setUpgrading(null);
    }
  };

  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      tier: "free" as SubscriptionTier,
      tagline: "Dip your toes in",
      icon: <Sparkles className="h-5 w-5" />,
      features: [
        { text: "Unlimited text chat with all characters", included: true },
        { text: "Rizz Coach (Normal Mode)", included: true },
        { text: "Browse character gallery", included: true },
        { text: "Short-term memory (20 messages)", included: true },
        { text: "5 free gems daily (login reward)", included: true },
        { text: "Image generation", included: false },
        { text: "Spicy / Dirty Talk mode", included: false },
        { text: "Voice notes", included: false },
      ],
      color: "gray",
      gradient: "from-gray-600 to-gray-800",
    },
    {
      name: "Velvet Gold",
      price: "$19.99",
      period: "per month",
      tier: "gold" as SubscriptionTier,
      tagline: "Everything you need to get hooked",
      icon: <Crown className="h-5 w-5" />,
      popular: true,
      features: [
        { text: "Everything in Free", included: true },
        { text: "50 image generations per month", included: true },
        { text: "Rizz Coach Spicy Mode 🌶️", included: true },
        { text: "Unlimited conversation memory", included: true },
        { text: "Private gallery (20 saved images)", included: true },
        { text: "Character gift sending", included: true },
        { text: "Voice notes", included: false },
        { text: "Scenario Dice & Visual DNA", included: false },
      ],
      color: "yellow",
      gradient: "from-yellow-500 to-amber-600",
    },
    {
      name: "Velvet Noir",
      price: "$39.99",
      period: "per month",
      tier: "noir" as SubscriptionTier,
      tagline: "The complete, unfiltered experience",
      icon: <Gem className="h-5 w-5" />,
      features: [
        { text: "Everything in Gold", included: true },
        { text: "Unlimited image generations", included: true },
        { text: "Unlimited private gallery", included: true },
        { text: "Voice notes from characters", included: true },
        { text: "Scenario Dice (random events)", included: true },
        { text: "Visual DNA (customize looks)", included: true },
        { text: "Nightly exclusive characters", included: true },
        { text: "Priority AI response speed", included: true },
      ],
      color: "purple",
      gradient: "from-purple-600 to-pink-600",
    },
  ];

  return (
    <div className="flex h-full flex-col gap-8 pb-20">
      {/* Header */}
      <header className="text-center space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-white/50">Pricing</p>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Choose your experience
        </h1>
        <p className="max-w-md mx-auto text-sm text-white/60">
          Your subscription unlocks features. Gems fuel your interactions.
        </p>
      </header>

      {/* Pricing Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {tiers.map((plan) => {
          const isCurrent = plan.tier === currentTier;
          const isDowngrade = (plan.tier === 'free' && currentTier !== 'free') || 
            (plan.tier === 'gold' && currentTier === 'noir');

          return (
            <div
              key={plan.tier}
              className={`relative rounded-2xl border ${
                plan.popular
                  ? "border-purple-500/50 bg-gradient-to-br from-purple-500/10 to-pink-500/10 shadow-[0_0_40px_rgba(168,85,247,0.3)]"
                  : "border-white/10 bg-black/25"
              } p-6 flex flex-col`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 text-xs font-medium text-white">
                  Most Popular
                </div>
              )}

              {/* Plan Info */}
              <div className="mb-6">
                <div className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${plan.gradient} bg-clip-text`}>
                  <span className={`text-2xl font-bold bg-gradient-to-r ${plan.gradient} bg-clip-text text-transparent`}>
                    {plan.name}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-sm text-white/50">/{plan.period}</span>
                </div>
                <p className="mt-2 text-sm text-white/60">{plan.tagline}</p>
              </div>

              {/* CTA Button */}
              <button
                onClick={() => handleUpgrade(plan.tier)}
                disabled={isCurrent || plan.tier === 'free' || !!upgrading}
                className={`w-full rounded-xl py-3 px-4 text-sm font-semibold transition mb-6 ${
                  isCurrent
                    ? "bg-white/5 text-white/40 cursor-not-allowed"
                    : plan.popular
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:from-purple-500 hover:to-pink-500"
                    : plan.tier === 'noir'
                    ? "bg-white/10 text-white hover:bg-white/15"
                    : "bg-white/5 text-white/60 cursor-default"
                }`}
              >
                {upgrading === plan.tier ? 'Processing...' : 
                 isCurrent ? '✓ Current Plan' : 
                 plan.tier === 'free' ? 'Free Forever' :
                 `Upgrade to ${plan.name}`}
              </button>

              {/* Features */}
              <div className="space-y-3 flex-1">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    {feature.included ? (
                      <Check className="h-4 w-4 flex-shrink-0 text-green-400 mt-0.5" />
                    ) : (
                      <Lock className="h-4 w-4 flex-shrink-0 text-white/20 mt-0.5" />
                    )}
                    <span className={`text-sm ${feature.included ? "text-white/90" : "text-white/35"}`}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* How it works */}
      <div className="rounded-2xl border border-white/10 bg-black/25 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-white">How Velvet Works</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-500/20">
              <Crown className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Subscription = Features</p>
              <p className="text-xs text-white/60">Your tier unlocks capabilities like image gen, voice notes, and spicy mode.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-500/20">
              <Gem className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Gems = Fuel</p>
              <p className="text-xs text-white/60">Gems power your chats, image requests, and gifts. Earn free daily or buy more.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-500/20">
              <Flame className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">Daily Login Rewards</p>
              <p className="text-xs text-white/60">5 free gems every day. Bonus gems on day 7, 14, and 30 streaks.</p>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-purple-500/20">
              <Sparkles className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">No commitment</p>
              <p className="text-xs text-white/60">Start free, upgrade when ready. Cancel anytime.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gem Store CTA */}
      <Link href="/store" className="block">
        <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-5 flex items-center justify-between transition hover:border-purple-500/50">
          <div className="flex items-center gap-3">
            <Gem className="h-6 w-6 text-purple-400" />
            <div>
              <p className="text-sm font-semibold text-white">Need more gems?</p>
              <p className="text-xs text-white/60">Top up your balance in the Gem Store</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-purple-400" />
        </div>
      </Link>
    </div>
  );
}
