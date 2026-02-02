"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Lock, Sparkles, Image as ImageIcon, Mic, Dice6, Palette, Crown, Zap } from "lucide-react";
import { getUserSubscription, saveUserSubscription, type SubscriptionTier, TIER_LIMITS } from "@/app/lib/subscription";

export default function PricingPage() {
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>(() => {
    if (typeof window !== 'undefined') {
      return getUserSubscription().tier;
    }
    return 'free';
  });

  const handleUpgrade = (tier: SubscriptionTier) => {
    // In production, this would integrate with a payment provider
    // For now, we'll just update localStorage
    const newSubscription = {
      tier: tier,
      imageGenerationsUsed: 0,
      imageGenerationsLimit: TIER_LIMITS[tier].imageGenerations,
      galleryImagesCount: 0,
      galleryLimit: TIER_LIMITS[tier].galleryLimit,
      createdAt: Date.now(),
      expiresAt: tier !== 'free' ? Date.now() + (30 * 24 * 60 * 60 * 1000) : undefined, // 30 days
    };
    saveUserSubscription(newSubscription);
    setCurrentTier(tier);
    // In production, redirect to payment processing
    alert(`Upgraded to ${tier === 'gold' ? 'Velvet Gold' : 'Velvet Noir'}! (Demo mode - no payment processed)`);
  };

  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "Forever",
      tier: "free" as SubscriptionTier,
      description: "Perfect for getting started",
      features: [
        { text: "Unlimited text chat", included: true },
        { text: "Standard characters", included: true },
        { text: "Rizz Coach (Normal Mode)", included: true },
        { text: "View images (no generation)", included: true },
        { text: "Short-term memory (20 messages)", included: true },
        { text: "Image generation", included: false },
        { text: "Rizz Coach (Spicy Mode)", included: false },
        { text: "Private Gallery", included: false },
        { text: "Unlimited memory", included: false },
      ],
      color: "from-gray-600 to-gray-800",
      buttonText: "Current Plan",
      buttonDisabled: currentTier === 'free',
    },
    {
      name: "Velvet Gold",
      price: "$19.99",
      period: "per month",
      tier: "gold" as SubscriptionTier,
      description: "Everything you need",
      popular: true,
      features: [
        { text: "Everything in Free", included: true },
        { text: "Unlimited memory", included: true },
        { text: "50 image generations/month", included: true },
        { text: "Rizz Coach (Spicy Mode)", included: true },
        { text: "Private Gallery (20 images)", included: true },
        { text: "Voice Notes", included: false },
        { text: "Scenario Dice", included: false },
        { text: "Unlimited images", included: false },
        { text: "Nightly character access", included: false },
        { text: "Visual DNA", included: false },
      ],
      color: "from-yellow-500 to-amber-600",
      buttonText: currentTier === 'gold' ? "Current Plan" : "Upgrade to Gold",
      buttonDisabled: currentTier === 'gold',
    },
    {
      name: "Velvet Noir",
      price: "$39.99",
      period: "per month",
      tier: "noir" as SubscriptionTier,
      description: "The complete experience",
      features: [
        { text: "Everything in Gold", included: true },
        { text: "Unlimited image generations", included: true },
        { text: "Unlimited Private Gallery", included: true },
        { text: "Voice Notes", included: true },
        { text: "Scenario Dice", included: true },
        { text: "Visual DNA (customize outfits/locations)", included: true },
        { text: "Nightly character access", included: true },
      ],
      color: "from-purple-600 to-pink-600",
      buttonText: currentTier === 'noir' ? "Current Plan" : "Upgrade to Noir",
      buttonDisabled: currentTier === 'noir',
    },
  ];

  return (
    <div className="flex h-full flex-col gap-6">
      <header className="text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-white/50">
          Pricing
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
          Choose your experience
        </h1>
        <p className="mt-1 max-w-md mx-auto text-sm text-white/70">
          Start free, upgrade when you're ready for more.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        {tiers.map((plan) => (
          <div
            key={plan.tier}
            className={`relative rounded-2xl border ${
              plan.popular
                ? "border-purple-500/50 bg-gradient-to-br from-purple-500/10 to-pink-500/10 shadow-[0_0_40px_rgba(168,85,247,0.3)]"
                : "border-white/10 bg-black/25"
            } p-6`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-3 py-1 text-xs font-medium text-white">
                Most Popular
              </div>
            )}

            <div className="mb-6">
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold bg-gradient-to-r ${plan.color} bg-clip-text text-transparent`}>
                  {plan.name}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                <span className="text-sm text-white/60">{plan.period}</span>
              </div>
              <p className="mt-2 text-sm text-white/70">{plan.description}</p>
            </div>

            <button
              onClick={() => handleUpgrade(plan.tier)}
              disabled={plan.buttonDisabled}
              className={`w-full rounded-xl py-3 px-4 text-sm font-medium transition ${
                plan.buttonDisabled
                  ? "bg-white/5 text-white/40 cursor-not-allowed"
                  : plan.popular
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] hover:from-purple-500 hover:to-pink-500"
                  : "bg-white/10 text-white hover:bg-white/15"
              }`}
            >
              {plan.buttonText}
            </button>

            <div className="mt-6 space-y-3">
              {plan.features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  {feature.included ? (
                    <Check className="h-5 w-5 flex-shrink-0 text-green-400" />
                  ) : (
                    <Lock className="h-5 w-5 flex-shrink-0 text-white/30" />
                  )}
                  <span
                    className={`text-sm ${
                      feature.included ? "text-white/90" : "text-white/40"
                    }`}
                  >
                    {feature.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-black/25 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">Feature Comparison</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-medium text-white">Rizz Coach</p>
              <p className="text-xs text-white/60">Free: Normal | Gold+: Spicy</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-medium text-white">Image Generation</p>
              <p className="text-xs text-white/60">Free: View | Gold: 50/mo | Noir: Unlimited</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Mic className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-medium text-white">Voice Notes</p>
              <p className="text-xs text-white/60">Noir only</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dice6 className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-medium text-white">Scenario Dice</p>
              <p className="text-xs text-white/60">Noir only</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
