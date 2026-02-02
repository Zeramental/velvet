import type { Character } from "../components/character-card";
import { CharacterCard } from "../components/character-card";
import { ArrowUpRight } from "lucide-react";

const TRENDING_CHARACTERS: Character[] = [
  {
    id: "crowd-favorite",
    name: "Crowd Favorite",
    bio: "The character people won’t stop talking about in #general tonight.",
    avatarInitials: "CF",
    accent: "from-purple-300 via-fuchsia-300 to-amber-300",
    badges: ["Trending", "SFW"],
  },
  {
    id: "mod-darling",
    name: "Mod Darling",
    bio: "Approved by mods, adored by regulars, safe to recommend to anyone.",
    avatarInitials: "MD",
    accent: "from-emerald-200 via-teal-300 to-sky-300",
    badges: ["Trusted"],
  },
  {
    id: "after-hours",
    name: "After Hours Host",
    bio: "Keeps late-night channels warm with calm, unhurried conversation.",
    avatarInitials: "AH",
    accent: "from-indigo-200 via-purple-300 to-rose-300",
    badges: ["Late night"],
  },
];

function BrandCircle({
  type,
}: {
  type: "discord" | "x";
}) {
  const isDiscord = type === "discord";
  return (
    <div
      className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold ${
        isDiscord
          ? "bg-[#5865F2] text-white"
          : "border border-white/40 bg-black text-white"
      }`}
      aria-hidden="true"
    >
      {isDiscord ? "Ｄ" : "𝕏"}
    </div>
  );
}

export default function CommunityPage() {
  return (
    <div className="flex h-full flex-col gap-6">
      <header className="space-y-1.5">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
          Community
        </p>
        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          Stay close to the Velvet crowd.
        </h1>
        <p className="max-w-md text-xs text-white/70 sm:text-sm">
          Get the quiet updates, the loud drops, and the spaces where people
          talk about what actually lands.
        </p>
      </header>

      {/* Hero CTAs */}
      <section className="space-y-4 sm:space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <button
            type="button"
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-4 text-left shadow-[0_0_28px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:bg-white/10 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <BrandCircle type="discord" />
              <div>
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-white/60">
                  Join Discord
                </p>
                <p className="text-sm font-semibold text-white sm:text-base">
                  Velvet Lounge
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-white/75">
              <p>Private channels, drops, and late-night voice rooms.</p>
              <ArrowUpRight className="ml-3 h-4 w-4 shrink-0 text-white/70" />
            </div>
          </button>

          <button
            type="button"
            className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/5 p-4 text-left shadow-[0_0_28px_rgba(0,0,0,0.7)] backdrop-blur-xl transition hover:bg-white/10 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <BrandCircle type="x" />
              <div>
                <p className="text-[0.7rem] uppercase tracking-[0.16em] text-white/60">
                  Follow on X
                </p>
                <p className="text-sm font-semibold text-white sm:text-base">
                  @usevelvet
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-white/75">
              <p>Release notes, teasers, and the occasional spicy poll.</p>
              <ArrowUpRight className="ml-3 h-4 w-4 shrink-0 text-white/70" />
            </div>
          </button>
        </div>
      </section>

      {/* Top community characters */}
      <section className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
              Top community characters
            </p>
            <p className="mt-1 text-xs text-white/70 sm:text-sm">
              Trending inside the Discord and most saved this week.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
          {TRENDING_CHARACTERS.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      </section>
    </div>
  );
}

