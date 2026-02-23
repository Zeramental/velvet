"use client";

import { Gem, ShoppingBag, Crown, X } from 'lucide-react';
import Link from 'next/link';

interface OutOfGemsModalProps {
  needed?: number;
  current?: number;
  onClose: () => void;
}

export function OutOfGemsModal({ needed, current = 0, onClose }: OutOfGemsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="relative mx-4 w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1a1025] to-[#0f0f0f] shadow-[0_0_60px_rgba(168,85,247,0.2)]"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-3 top-3 z-10 rounded-full bg-white/10 p-1.5 text-white/60 hover:text-white">
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pt-8 pb-2 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30">
            <Gem className="h-8 w-8 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Out of Gems!</h2>
          <p className="mt-2 text-sm text-white/60">
            {needed 
              ? `You need ${needed} gems but only have ${current}.` 
              : "You've run out of gems to continue."
            }
          </p>
        </div>

        <div className="px-6 py-4 space-y-3">
          {/* Buy gems */}
          <Link href="/store" onClick={onClose}>
            <button className="w-full flex items-center gap-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 p-3.5 text-left transition shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)]">
              <ShoppingBag className="h-5 w-5 text-white flex-shrink-0" />
              <div>
                <div className="text-sm font-semibold text-white">Get More Gems</div>
                <div className="text-xs text-white/70">Starting at 100 gems for $9.99</div>
              </div>
            </button>
          </Link>

          {/* Upgrade subscription */}
          <Link href="/pricing" onClick={onClose}>
            <button className="w-full flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3.5 text-left transition hover:bg-white/10 hover:border-purple-500/30 mt-3">
              <Crown className="h-5 w-5 text-yellow-400 flex-shrink-0" />
              <div>
                <div className="text-sm font-semibold text-white">Upgrade Your Plan</div>
                <div className="text-xs text-white/60">Unlock more features & bonus gems</div>
              </div>
            </button>
          </Link>
        </div>

        <div className="px-6 pb-6 pt-2">
          <button onClick={onClose} className="w-full rounded-xl bg-white/5 py-2.5 text-xs text-white/50 hover:text-white/70 transition">
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
