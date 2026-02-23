"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Lock, ArrowRight, Sparkles, Flame, Gem } from "lucide-react";
import { getAllChats } from "@/app/lib/storage";
import { loadProfileFromDB } from "@/app/lib/db-storage";
import { getUserSubscription, canAccessGallery } from "@/app/lib/subscription";
import { HeroBanner } from "@/app/components/hero-banner";
import { getRecommendedCharacters, type CharacterStyle } from "@/app/lib/characters";
import { FirstMatchModal } from "@/app/components/first-match-modal";
import { DailyRewardModal } from "@/app/components/daily-reward-modal";
import { StreakBadge } from "@/app/components/streak-badge";
import { useSubscription } from "@/app/hooks/use-subscription";

// Calculate intimacy level from message count
const calculateIntimacyLevel = (count: number): number => {
  if (count < 5) return 1;
  if (count < 10) return 2;
  if (count < 20) return 3;
  if (count < 35) return 4;
  if (count < 50) return 5;
  return Math.min(10, Math.floor(count / 5) + 1);
};

const getIntimacyStatus = (level: number): string => {
  if (level < 2) return "Stranger";
  if (level < 3) return "Acquaintance";
  if (level < 5) return "Pet";
  if (level < 7) return "Favorite";
  return "Obsession";
};

const getLevelProgress = (count: number, level: number): number => {
  if (level === 1) return (count / 5) * 100;
  if (level === 2) return ((count - 5) / 5) * 100;
  if (level === 3) return ((count - 10) / 10) * 100;
  if (level === 4) return ((count - 20) / 15) * 100;
  if (level === 5) return ((count - 35) / 15) * 100;
  const baseCount = 50 + (level - 6) * 5;
  return ((count - baseCount) / 5) * 100;
};

export default function Dashboard() {
  const [recentChats, setRecentChats] = useState<any[]>([]);
  const [subscription, setSubscription] = useState(() => getUserSubscription());
  const [preferredStyle, setPreferredStyle] = useState<CharacterStyle | null>(null);
  const [showFirstMatchModal, setShowFirstMatchModal] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const { claimDailyReward, subscription: serverSub, refresh: refreshSub } = useSubscription();

  useEffect(() => {
    const loadChats = async () => {
      const chats = await getAllChats();
      const recent = chats
        .filter(chat => chat.type === 'character')
        .slice(0, 3)
        .map(chat => {
          const messageCount = chat.messages?.length || 0;
          const level = calculateIntimacyLevel(messageCount);
          return {
            id: chat.characterId || chat.id,
            characterName: chat.characterId || "Character",
            lastMessage: chat.messages?.[chat.messages.length - 1]?.parts?.[0]?.text || "No messages yet",
            messageCount,
            level,
            status: getIntimacyStatus(level),
            progress: getLevelProgress(messageCount, level),
          };
        });
      setRecentChats(recent);
    };
    loadChats();
    // Show daily reward modal on dashboard load
    setShowDailyReward(true);
  }, []);

  useEffect(() => {
    const loadProfileAndSyncVibe = async () => {
      const profile = await loadProfileFromDB();
      if (profile?.preferred_style) {
        setPreferredStyle(profile.preferred_style);
        if (typeof window !== "undefined" && !localStorage.getItem("velvet_first_match_shown")) {
          setShowFirstMatchModal(true);
        }
      } else {
        const cookies = document.cookie.split(";");
        const vibeCookie = cookies.find((c) => c.trim().startsWith("velvet_preferred_style="));
        const vibe = vibeCookie?.split("=")[1]?.trim();
        if (vibe && ["anime", "realistic", "fantasy"].includes(vibe)) {
          try {
            await fetch("/api/profile/preferred-style", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ preferred_style: vibe }),
            });
            document.cookie = "velvet_preferred_style=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            setPreferredStyle(vibe as CharacterStyle);
            if (typeof window !== "undefined" && !localStorage.getItem("velvet_first_match_shown")) {
              setShowFirstMatchModal(true);
            }
          } catch (e) {
            console.error("Failed to sync preferred style:", e);
          }
        }
      }
    };
    loadProfileAndSyncVibe();
  }, []);

  const recommendedChars = getRecommendedCharacters(preferredStyle);

  const handleVaultClick = () => {
    if (!canAccessGallery(subscription)) {
      alert("Upgrade to Velvet Noir to unlock The Vault.");
      window.location.href = '/pricing';
    }
  };

  return (
    <div className="flex h-full flex-col gap-6">
      {/* Daily Reward Modal */}
      {showDailyReward && (
        <DailyRewardModal
          onClaim={claimDailyReward}
          onClose={() => setShowDailyReward(false)}
        />
      )}

      <header className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
            Today on Velvet
          </p>
          <div className="flex items-center gap-3">
            <StreakBadge streak={serverSub.dailyLoginStreak} />
            <span className="flex items-center gap-1 text-xs text-purple-300">
              <Gem className="h-3 w-3" /> {serverSub.gemBalance}
            </span>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-white">
          Come back to where you left off.
        </h1>
        <p className="max-w-md text-xs text-white/70 sm:text-sm">
          Quiet, private, and ready whenever you are.
        </p>
      </header>

      {/* Marketing Hero Banner */}
      <HeroBanner />

      {/* Seraphina Hero Banner - Stacked on mobile (Fallback if no marketing slides) */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] hidden">
        {/* Mobile: Stack layout */}
        <div className="md:hidden flex flex-col">
          {/* Image on top */}
          <div 
            className="relative aspect-video bg-cover bg-center"
            style={{
              backgroundImage: `url('/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg')`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>
          {/* Text below */}
          <div className="p-6 bg-black/40 backdrop-blur-xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/70 mb-2">
              Featured Character
            </p>
            <h2 className="text-xl font-bold text-white mb-2">
              She&apos;s waiting in the car.
            </h2>
            <p className="text-sm text-white/90 mb-1 font-medium">
              Seraphina Vance
            </p>
            <p className="text-xs text-white/75 mb-4">
              The Billionaire Matriarch. She buys what she wants. Do you want to be owned?
            </p>
            <Link
              href="/character/4"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 animate-pulse"
            >
              Get in the Passenger Seat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Desktop: Original layout */}
        <div 
          className="hidden md:block relative h-[320px] bg-cover bg-center"
          style={{
            backgroundImage: `url('/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg')`,
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          
          {/* Glassmorphism Text Container */}
          <div className="absolute inset-0 flex items-center">
            <div className="relative z-10 px-8 py-10">
              <div className="backdrop-blur-xl bg-black/30 rounded-2xl border border-white/20 p-8 max-w-lg shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/70 mb-2">
                  Featured Character
                </p>
                <h2 className="text-3xl font-bold text-white mb-3">
                  She&apos;s waiting in the car.
                </h2>
                <p className="text-base text-white/90 mb-1 font-medium">
                  Seraphina Vance
                </p>
                <p className="text-sm text-white/75 mb-6">
                  The Billionaire Matriarch. She buys what she wants. Do you want to be owned?
                </p>
                <Link
                  href="/character/4"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.7)]"
                >
                  Get in the Passenger Seat
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Chats with Intimacy Levels */}
      {recentChats.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/60">
              Recent Chats
            </p>
            <Link
              href="/chats"
              className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {recentChats.map((chat) => (
              <Link
                key={chat.id}
                href={`/character/${chat.id}`}
                className="block rounded-2xl border border-white/10 bg-white/5 p-3 md:p-4 shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:bg-white/10"
              >
                {/* Mobile: List view with avatar */}
                <div className="flex items-center gap-3 md:block">
                  <div className="flex-shrink-0 md:hidden">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2 md:mb-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {chat.characterName}
                        </h3>
                        <p className="text-xs text-white/60 mt-0.5 line-clamp-1 md:line-clamp-1">
                          {chat.lastMessage}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <span className="text-xs font-medium text-purple-300">
                          Lv.{chat.level}
                        </span>
                        <p className="text-[0.7rem] text-white/50">
                          {chat.status}
                        </p>
                      </div>
                    </div>
                    {/* Intimacy Progress Bar */}
                    <div className="mt-2 md:mt-3 space-y-1">
                      <div className="flex items-center justify-between text-[0.7rem] text-white/60">
                        <span className="hidden md:inline">Intimacy: Level {chat.level} ({chat.status})</span>
                        <span className="md:hidden">Level {chat.level}</span>
                        <span>{Math.round(chat.progress)}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(0, chat.progress))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended carousel - filtered by preferred_style when set */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/60">
            Recommended characters
          </p>
          {preferredStyle && (
            <span className="text-[0.65rem] text-purple-300/80 capitalize">{preferredStyle} for you</span>
          )}
        </div>

        <div className="-mx-4 overflow-x-auto pb-1 pl-4 pr-4 sm:-mx-6 sm:pl-6 sm:pr-6">
          <div className="flex gap-3 snap-x snap-mandatory">
            {recommendedChars.map((char) => (
              <Link
                key={char.id}
                href={`/character/${char.id}`}
                className="relative flex min-w-[140px] max-w-[160px] snap-start flex-col rounded-2xl border border-white/10 bg-white/5 overflow-hidden shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:bg-white/10 hover:border-purple-500/30"
              >
                <div className="aspect-[9/12] bg-gradient-to-b from-purple-500/20 to-transparent">
                  <img
                    src={char.portraitImage}
                    alt={char.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-3">
                  <h3 className="text-sm font-semibold text-white truncate">{char.name}</h3>
                  <p className="mt-0.5 text-[0.7rem] text-white/60 line-clamp-2">{char.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {showFirstMatchModal && preferredStyle && (
        <FirstMatchModal preferredStyle={preferredStyle} onClose={() => setShowFirstMatchModal(false)} />
      )}

      {/* The Vault - Locked Content Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/60">
            The Vault (Locked Content)
          </p>
          <span className="text-[0.65rem] text-white/45">Noir Only</span>
        </div>

        <div className="-mx-4 overflow-x-auto pb-1 pl-4 pr-4 sm:-mx-6 sm:pl-6 sm:pr-6">
          <div className="flex gap-3 snap-x snap-mandatory">
            {/* Card 1: Seraphina's Private Diary */}
            <button
              onClick={handleVaultClick}
              className="relative flex min-w-[240px] max-w-[260px] snap-start flex-col justify-between rounded-2xl border border-white/10 bg-gray-900/50 p-4 text-left shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(147,112,255,0.3)]"
            >
              {/* Lock Overlay */}
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 backdrop-blur-sm opacity-0 transition-opacity hover:opacity-100">
                <div className="flex flex-col items-center gap-2">
                  <Lock className="h-8 w-8 text-purple-400" />
                  <span className="text-xs font-medium text-white">Upgrade to Unlock</span>
                </div>
              </div>
              
              <div className="relative z-0">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-2xl">
                  🔒
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">
                  Seraphina&apos;s Private Diary
                </h3>
                <p className="text-xs text-white/60">
                  Read her unfiltered thoughts about you.
                </p>
              </div>
              <div className="mt-4 text-[0.7rem] text-white/40">
                Velvet Noir
              </div>
            </button>

            {/* Card 2: Voice Note */}
            <button
              onClick={handleVaultClick}
              className="relative flex min-w-[240px] max-w-[260px] snap-start flex-col justify-between rounded-2xl border border-white/10 bg-gray-900/50 p-4 text-left shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(147,112,255,0.3)]"
            >
              {/* Lock Overlay */}
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 backdrop-blur-sm opacity-0 transition-opacity hover:opacity-100">
                <div className="flex flex-col items-center gap-2">
                  <Lock className="h-8 w-8 text-purple-400" />
                  <span className="text-xs font-medium text-white">Upgrade to Unlock</span>
                </div>
              </div>
              
              <div className="relative z-0">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-2xl">
                  🔒
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">
                  Voice Note: &apos;Good Boy&apos;
                </h3>
                <p className="text-xs text-white/60">
                  Audio generated 2 hours ago.
                </p>
              </div>
              <div className="mt-4 text-[0.7rem] text-white/40">
                Velvet Noir
              </div>
            </button>

            {/* Card 3: Matilda's Broken Seal */}
            <button
              onClick={handleVaultClick}
              className="relative flex min-w-[240px] max-w-[260px] snap-start flex-col justify-between rounded-2xl border border-white/10 bg-gray-900/50 p-4 text-left shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(147,112,255,0.3)]"
            >
              {/* Lock Overlay */}
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 backdrop-blur-sm opacity-0 transition-opacity hover:opacity-100">
                <div className="flex flex-col items-center gap-2">
                  <Lock className="h-8 w-8 text-purple-400" />
                  <span className="text-xs font-medium text-white">Upgrade to Unlock</span>
                </div>
              </div>
              
              <div className="relative z-0">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20 text-2xl">
                  🔒
                </div>
                <h3 className="text-sm font-semibold text-white mb-1">
                  Matilda&apos;s Broken Seal
                </h3>
                <p className="text-xs text-white/60">
                  Exclusive Image Gallery.
                </p>
              </div>
              <div className="mt-4 text-[0.7rem] text-white/40">
                Velvet Noir
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
