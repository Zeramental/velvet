"use client";

import { Flame } from 'lucide-react';

export function StreakBadge({ streak, compact = false }: { streak: number; compact?: boolean }) {
  if (streak <= 0) return null;

  const isMilestone = streak % 7 === 0;

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium ${
        isMilestone ? 'text-orange-400' : 'text-orange-300/70'
      }`}>
        <Flame className="h-3 w-3" />
        {streak}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
      isMilestone 
        ? 'bg-orange-500/20 border-orange-500/30 text-orange-300 shadow-[0_0_12px_rgba(249,115,22,0.3)]' 
        : 'bg-white/5 border-white/10 text-white/60'
    }`}>
      <Flame className={`h-3.5 w-3.5 ${isMilestone ? 'text-orange-400 animate-pulse' : 'text-orange-300/50'}`} />
      <span>{streak} day{streak !== 1 ? 's' : ''}</span>
      {isMilestone && <span className="text-orange-400">🔥</span>}
    </div>
  );
}
