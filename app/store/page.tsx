"use client";

import { useState, useEffect } from "react";
import { Gem, Loader2, Shield } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

const GEM_TIERS = [
  {
    id: "pouch",
    name: "Pouch",
    gems: 100,
    price: 9.99,
    features: ["Approx. 100 Messages", "20 Image Generations", "Standard Voice Access"],
    borderClass: "border-zinc-700",
    accentClass: "",
  },
  {
    id: "chest",
    name: "Chest",
    gems: 500,
    price: 39.99,
    features: ["Approx. 500 Messages", "100 Image Generations", "Priority Voice Access"],
    borderClass: "border-purple-500",
    accentClass: "ring-2 ring-purple-500/50",
    badge: "Best Value",
  },
  {
    id: "vault",
    name: "Vault",
    gems: 1500,
    price: 99.99,
    features: ["Approx. 1500 Messages", "300 Image Generations", "Priority Voice Access"],
    borderClass: "border-amber-500/60",
    accentClass: "border-amber-500/60",
    gold: true,
  },
];

export default function StorePage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  useEffect(() => {
    loadBalance();
  }, []);

  async function loadBalance() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setBalance(null);
        return;
      }
      const { data } = await supabase
        .from("profiles")
        .select("gem_balance")
        .eq("user_id", user.id)
        .single();
      setBalance(data?.gem_balance ?? 0);
    } catch {
      setBalance(0);
    } finally {
      setIsLoading(false);
    }
  }

  const handlePurchase = async (productId: string) => {
    setPurchasingId(productId);
    try {
      const res = await fetch("/api/gems/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Purchase failed");
      if (data.url) window.location.href = data.url;
      else throw new Error("No checkout URL");
    } catch (err: any) {
      alert(err.message || "Failed to start purchase.");
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <div className="flex h-full flex-col gap-8">
      <header className="space-y-2">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">Store</p>
        <h1 className="text-2xl font-semibold text-white">Refill your Balance.</h1>
        <div className="flex items-center gap-3 rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-600/20 to-pink-600/20 px-5 py-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/30">
            <Gem className="h-6 w-6 text-purple-300" />
          </div>
          <div>
            <p className="text-xs text-white/60">Current balance</p>
            <p className="text-2xl font-bold text-white tabular-nums">
              {isLoading ? "…" : (balance ?? 0)} gems
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {GEM_TIERS.map((tier) => (
          <div
            key={tier.id}
            className={`relative flex flex-col rounded-2xl border-2 bg-white/5 p-6 backdrop-blur-xl transition hover:bg-white/8 ${tier.borderClass} ${tier.accentClass} ${tier.id === "chest" ? "hover:animate-pulse" : ""}`}
          >
            {tier.badge && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-purple-600 text-white text-xs font-semibold">
                {tier.badge}
              </div>
            )}
            <div className="text-center mb-6">
              <div className="flex justify-center gap-2 mb-2">
                <Gem className={`h-7 w-7 ${tier.gold ? "text-amber-400" : "text-purple-400"}`} />
                <span className={`text-3xl font-bold ${tier.gold ? "text-amber-400" : "text-white"}`}>
                  {tier.gems}
                </span>
              </div>
              <p className="text-sm text-white/60 mb-1">{tier.name}</p>
              <p className={`text-2xl font-semibold ${tier.gold ? "text-amber-400" : "text-white"}`}>
                ${tier.price.toFixed(2)}
              </p>
            </div>
            <ul className="space-y-2 mb-6 flex-1">
              {tier.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => handlePurchase(tier.id)}
              disabled={!!purchasingId}
              className={`w-full py-3 rounded-xl font-medium text-white transition disabled:opacity-50 disabled:cursor-not-allowed ${
                tier.gold
                  ? "bg-amber-600/80 hover:bg-amber-500/90"
                  : tier.id === "chest"
                  ? "bg-purple-600 hover:bg-purple-500"
                  : "bg-zinc-700 hover:bg-zinc-600"
              }`}
            >
              {purchasingId === tier.id ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Securing your vault…
                </span>
              ) : (
                "Buy"
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs text-zinc-500 text-center">
          Purchases are final. Gems are consumed upon use and cannot be refunded.
        </p>
        <div className="flex items-center justify-center gap-2 text-zinc-500">
          <Shield className="h-4 w-4" />
          <span className="text-xs">Secured by Stripe</span>
        </div>
      </div>
    </div>
  );
}
