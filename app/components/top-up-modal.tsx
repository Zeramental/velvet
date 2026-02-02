"use client";

import { useState } from "react";
import { X, Gem, Loader2, Tag, Check, Shield } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface TopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  onPurchaseComplete: () => void;
}

const GEM_PRODUCTS = [
  {
    id: 'pouch',
    name: 'Pouch',
    gems: 100,
    price: 9.99,
    pricePerGem: 0.10,
    popular: false,
    features: ['Approx. 100 Messages', '20 Image Generations', 'Standard Voice Access'],
  },
  {
    id: 'chest',
    name: 'Chest',
    gems: 500,
    price: 39.99,
    pricePerGem: 0.08,
    popular: true,
    features: ['Approx. 500 Messages', '100 Image Generations', 'Priority Voice Access'],
  },
  {
    id: 'vault',
    name: 'Vault',
    gems: 1500,
    price: 99.99,
    pricePerGem: 0.067,
    popular: false,
    features: ['Approx. 1500 Messages', '300 Image Generations', 'Priority Voice Access'],
  },
] as const;

export function TopUpModal({ isOpen, onClose, currentBalance, onPurchaseComplete }: TopUpModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoCodeError, setPromoCodeError] = useState<string | null>(null);
  const [promoCodeSuccess, setPromoCodeSuccess] = useState(false);
  const [promoReward, setPromoReward] = useState<number | null>(null);
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  if (!isOpen) return null;

  const handlePromoCode = async () => {
    if (!promoCode.trim()) return;

    setIsValidatingPromo(true);
    setPromoCodeError(null);
    setPromoCodeSuccess(false);

    try {
      const response = await fetch('/api/gems/redeem-promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode.toUpperCase() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid promo code');
      }

      setPromoCodeSuccess(true);
      setPromoReward(data.reward_amount);
      onPurchaseComplete(); // Refresh balance
    } catch (err: any) {
      setPromoCodeError(err.message || 'Failed to redeem promo code');
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handlePurchase = async (productId: string) => {
    setIsLoading(true);
    setError(null);
    setSelectedProduct(productId);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError('You must be logged in to purchase gems');
        setIsLoading(false);
        return;
      }

      // Create checkout session
      const response = await fetch('/api/gems/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (err: any) {
      console.error('Purchase error:', err);
      setError(err.message || 'Failed to start purchase. Please try again.');
      setIsLoading(false);
      setSelectedProduct(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}>
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden mx-auto my-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30">
              <Gem className="h-6 w-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Top Up Velvet Gems</h2>
              <p className="text-sm text-zinc-400">Current balance: {currentBalance} gems</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Products */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {GEM_PRODUCTS.map((product) => (
              <button
                key={product.id}
                onClick={() => handlePurchase(product.id)}
                disabled={isLoading}
                className={`relative p-6 rounded-lg border-2 transition-all ${
                  product.popular
                    ? 'border-purple-500 bg-gradient-to-br from-purple-600/10 to-pink-600/10'
                    : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
                } ${isLoading && selectedProduct === product.id ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
              >
                {product.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-purple-600 text-white text-xs font-medium">
                    Best Value
                  </div>
                )}
                
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Gem className="h-6 w-6 text-purple-400" />
                    <span className="text-2xl font-bold text-white">{product.gems}</span>
                  </div>
                  <p className="text-sm text-zinc-400 mb-1">{product.name}</p>
                  <p className="text-lg font-semibold text-white">${product.price}</p>
                  <p className="text-xs text-zinc-500 mt-1">${product.pricePerGem.toFixed(3)}/gem</p>
                  {product.features && (
                    <ul className="mt-2 space-y-1 text-left">
                      {product.features.map((f, i) => (
                        <li key={i} className="text-[0.65rem] text-zinc-500 flex items-center gap-1">
                          <span className="h-1 w-1 rounded-full bg-purple-400" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                  {isLoading && selectedProduct === product.id && (
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                      <span className="text-xs text-purple-300">Securing your vault…</span>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Promo Code Section */}
          <div className="mt-6 p-4 rounded-lg bg-zinc-950/50 border border-zinc-800">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-medium text-white">Have a Promo Code?</h3>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value.toUpperCase());
                  setPromoCodeError(null);
                  setPromoCodeSuccess(false);
                }}
                placeholder="Enter code (e.g., VELVET20)"
                className="flex-1 px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 uppercase"
                disabled={isValidatingPromo || promoCodeSuccess}
              />
              <button
                onClick={handlePromoCode}
                disabled={!promoCode.trim() || isValidatingPromo || promoCodeSuccess}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isValidatingPromo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : promoCodeSuccess ? (
                  <Check className="h-4 w-4" />
                ) : (
                  'Apply'
                )}
              </button>
            </div>
            {promoCodeError && (
              <p className="mt-2 text-xs text-red-400">{promoCodeError}</p>
            )}
            {promoCodeSuccess && promoReward && (
              <p className="mt-2 text-xs text-green-400 flex items-center gap-1">
                <Check className="h-3 w-3" />
                Success! {promoReward} gems added to your account.
              </p>
            )}
          </div>

          <div className="mt-4 p-4 rounded-lg bg-zinc-950/50 border border-zinc-800">
            <p className="text-xs text-zinc-400 text-center">
              💎 1 Gem = 1 Message | 5 Gems = 1 Image Generation
            </p>
            <p className="text-xs text-zinc-500 text-center mt-1">
              Secure payment via Stripe. Gems are credited instantly after payment.
            </p>
            <p className="text-xs text-zinc-600 text-center mt-2">
              Purchases are final. Gems are consumed upon use and cannot be refunded.
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-zinc-500">
              <Shield className="h-3.5 w-3.5" />
              <span className="text-[10px]">Secured by Stripe</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
