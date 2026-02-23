"use client";

import { useState, useEffect } from 'react';
import { Gem, Flame, Gift, X, Sparkles } from 'lucide-react';

interface DailyRewardModalProps {
  onClaim: () => Promise<{ success: boolean; gems_awarded?: number; streak?: number; is_bonus?: boolean; reason?: string }>;
  onClose: () => void;
}

export function DailyRewardModal({ onClaim, onClose }: DailyRewardModalProps) {
  const [claiming, setClaiming] = useState(false);
  const [result, setResult] = useState<{ gems: number; streak: number; isBonus: boolean } | null>(null);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const data = await onClaim();
      if (data.success) {
        setResult({ gems: data.gems_awarded!, streak: data.streak!, isBonus: data.is_bonus! });
      } else if (data.reason === 'already_claimed') {
        setAlreadyClaimed(true);
      }
    } catch (err) {
      console.error('Failed to claim reward:', err);
    } finally {
      setClaiming(false);
    }
  };

  // Auto-claim on open
  useEffect(() => {
    handleClaim();
  }, []);

  const streakDays = result?.streak || 0;
  const weekProgress = Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    active: i < (streakDays % 7 || 7),
    isBonus: i === 6,
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="relative mx-4 w-full max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#1a1025] to-[#0f0f0f] shadow-[0_0_60px_rgba(168,85,247,0.3)]"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button onClick={onClose} className="absolute right-3 top-3 z-10 rounded-full bg-white/10 p-1.5 text-white/60 hover:text-white">
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="px-6 pt-8 pb-4 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 shadow-[0_0_30px_rgba(168,85,247,0.5)]">
            {result ? (
              <Sparkles className="h-8 w-8 text-white animate-pulse" />
            ) : alreadyClaimed ? (
              <Flame className="h-8 w-8 text-white" />
            ) : (
              <Gift className="h-8 w-8 text-white animate-bounce" />
            )}
          </div>

          {result ? (
            <>
              <h2 className="text-xl font-bold text-white">+{result.gems} Gems!</h2>
              <p className="mt-1 text-sm text-white/70">
                {result.isBonus ? '🎉 Bonus day reward!' : 'Daily login reward claimed'}
              </p>
            </>
          ) : alreadyClaimed ? (
            <>
              <h2 className="text-xl font-bold text-white">Already Claimed!</h2>
              <p className="mt-1 text-sm text-white/70">Come back tomorrow for more gems</p>
            </>
          ) : (
            <>
              <h2 className="text-xl font-bold text-white">Daily Reward</h2>
              <p className="mt-1 text-sm text-white/70">Claiming your gems...</p>
            </>
          )}
        </div>

        {/* Streak Progress */}
        {(result || alreadyClaimed) && (
          <div className="px-6 pb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white/60">Weekly streak</span>
              <span className="flex items-center gap-1 text-xs font-medium text-orange-400">
                <Flame className="h-3 w-3" />
                {streakDays} day{streakDays !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex gap-1.5">
              {weekProgress.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className={`h-8 w-full rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                    day.active 
                      ? day.isBonus 
                        ? 'bg-gradient-to-br from-yellow-500 to-amber-600 text-white shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                        : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white' 
                      : 'bg-white/5 text-white/30 border border-white/10'
                  }`}>
                    {day.isBonus ? <Gem className="h-3.5 w-3.5" /> : day.day}
                  </div>
                  <span className="text-[0.6rem] text-white/40">
                    {day.isBonus ? '25' : '5'}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-center text-[0.65rem] text-white/40">
              Day 7: 25 gems • Day 14: 50 gems • Day 30: 100 gems
            </p>
          </div>
        )}

        {/* CTA */}
        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500"
          >
            {result ? 'Collect & Continue' : alreadyClaimed ? 'Got it' : 'Claiming...'}
          </button>
        </div>
      </div>
    </div>
  );
}
