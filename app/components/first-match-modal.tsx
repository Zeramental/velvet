"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { getRecommendedCharacters, type CharacterStyle } from "@/app/lib/characters";

interface FirstMatchModalProps {
  preferredStyle: CharacterStyle;
  onClose: () => void;
}

export function FirstMatchModal({ preferredStyle, onClose }: FirstMatchModalProps) {
  const characters = getRecommendedCharacters(preferredStyle).slice(0, 3);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("velvet_first_match_shown", "true");
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#1a0f2b]/95 p-6 shadow-[0_0_50px_rgba(168,85,247,0.3)] backdrop-blur-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-xl font-semibold text-white mb-1">Your fantasy awaits.</h2>
        <p className="text-sm text-white/60 mb-6">Start a conversation with one of our top characters for you.</p>

        <div className="grid grid-cols-3 gap-3">
          {characters.map((char) => (
            <Link
              key={char.id}
              href={`/character/${char.id}`}
              onClick={onClose}
              className="group flex flex-col items-center rounded-xl border border-white/10 bg-white/5 p-3 transition hover:border-purple-500/50 hover:bg-white/10"
            >
              <div className="relative h-20 w-20 overflow-hidden rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 mb-2">
                <img
                  src={char.portraitImage}
                  alt={char.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <span className="text-sm font-medium text-white truncate w-full text-center">
                {char.name}
              </span>
              <span className="text-xs text-white/50 truncate w-full text-center">
                {char.tagline}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
