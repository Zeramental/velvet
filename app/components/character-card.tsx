import { Play } from "lucide-react";

export type Character = {
  id: string;
  name: string;
  bio: string;
  avatarInitials: string;
  accent: string;
  badges: string[];
};

type CharacterCardProps = {
  character: Character;
};

export function CharacterCard({ character }: CharacterCardProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/25 p-3 shadow-[0_0_24px_rgba(0,0,0,0.5)] transition hover:border-white/25 hover:bg-black/30">
      <div className="flex items-start gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br p-[2px] shadow-[0_0_18px_rgba(0,0,0,0.65)]">
          <div
            className={`flex h-full w-full items-center justify-center rounded-[1rem] bg-gradient-to-br ${character.accent}`}
          >
            <span className="text-sm font-semibold tracking-wide text-black/80">
              {character.avatarInitials}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-semibold text-white">
              {character.name}
            </h3>
          </div>
          <p className="mt-1 line-clamp-3 text-xs text-white/70">
            {character.bio}
          </p>
        </div>

        <button
          type="button"
          aria-label={`Play voice preview for ${character.name}`}
          className="mt-0.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 shadow-[0_0_14px_rgba(0,0,0,0.6)] transition hover:border-white/40 hover:bg-white/10"
        >
          <Play className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {character.badges.map((badge) => (
          <span
            key={badge}
            className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[0.65rem] uppercase tracking-[0.16em] text-white/70"
          >
            {badge}
          </span>
        ))}
      </div>
    </article>
  );
}

