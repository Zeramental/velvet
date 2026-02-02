"use client";

import Link from "next/link";
import { Compass } from "lucide-react";

export function EmptyChatState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10">
        <Compass className="h-8 w-8 text-white/40" strokeWidth={1.5} />
      </div>
      <p className="text-sm font-medium text-white/70">No active conversations.</p>
      <p className="mt-1 text-xs text-white/40 max-w-[200px]">
        Start a chat with a character to see it here.
      </p>
      <Link
        href="/characters"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] transition hover:from-purple-500 hover:to-pink-500"
      >
        Explore Characters
      </Link>
    </div>
  );
}
