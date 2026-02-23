"use client";

import { useState } from 'react';
import { Gem, X, Loader2 } from 'lucide-react';

const GIFTS = [
  { id: 'rose', name: 'Red Rose', emoji: '🌹', gems: 5, reaction: 'blushes and smells it' },
  { id: 'champagne', name: 'Champagne', emoji: '🍾', gems: 15, reaction: 'pops it open with a grin' },
  { id: 'diamond', name: 'Diamond', emoji: '💎', gems: 50, reaction: 'eyes light up' },
  { id: 'lingerie', name: 'Lingerie Set', emoji: '👙', gems: 100, reaction: 'raises an eyebrow' },
  { id: 'trip', name: 'Weekend Getaway', emoji: '✈️', gems: 250, reaction: 'starts packing immediately' },
];

interface GiftPickerProps {
  characterId: string;
  characterName: string;
  gemBalance: number;
  onSend: (giftType: string) => Promise<any>;
  onClose: () => void;
}

export function GiftPicker({ characterId, characterName, gemBalance, onSend, onClose }: GiftPickerProps) {
  const [sending, setSending] = useState<string | null>(null);
  const [sent, setSent] = useState<{ name: string; emoji: string } | null>(null);

  const handleSend = async (gift: typeof GIFTS[0]) => {
    if (gemBalance < gift.gems) return;
    setSending(gift.id);
    try {
      await onSend(gift.id);
      setSent({ name: gift.name, emoji: gift.emoji });
      setTimeout(onClose, 2000);
    } catch (err) {
      console.error('Gift failed:', err);
    } finally {
      setSending(null);
    }
  };

  if (sent) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center" onClick={onClose}>
        <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#0f0f0f] p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="text-6xl mb-4 animate-bounce">{sent.emoji}</div>
          <h3 className="text-lg font-bold text-white">Gift Sent!</h3>
          <p className="mt-1 text-sm text-white/60">{characterName} loved the {sent.name}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#0f0f0f]" onClick={e => e.stopPropagation()}>
        {/* Handle (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="h-1 w-12 rounded-full bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div>
            <h3 className="text-sm font-semibold text-white">Send a Gift</h3>
            <p className="text-xs text-white/50">to {characterName}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-purple-300">
              <Gem className="h-3 w-3" /> {gemBalance}
            </span>
            <button onClick={onClose} className="text-white/40 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Gifts */}
        <div className="px-5 pb-5 space-y-2">
          {GIFTS.map(gift => {
            const canAfford = gemBalance >= gift.gems;
            return (
              <button
                key={gift.id}
                onClick={() => handleSend(gift)}
                disabled={!canAfford || !!sending}
                className={`w-full flex items-center gap-3 rounded-xl p-3 transition ${
                  canAfford 
                    ? 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-500/30' 
                    : 'bg-white/[0.02] border border-white/5 opacity-50 cursor-not-allowed'
                }`}
              >
                <span className="text-2xl">{gift.emoji}</span>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium text-white">{gift.name}</div>
                  <div className="text-xs text-white/50">*{characterName} {gift.reaction}*</div>
                </div>
                <div className="flex items-center gap-1 text-xs font-medium text-purple-300">
                  {sending === gift.id ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <>
                      <Gem className="h-3 w-3" /> {gift.gems}
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
