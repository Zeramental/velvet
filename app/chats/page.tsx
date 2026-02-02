"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Clock, MessageSquare, Sparkles } from "lucide-react";
import { getAllChats } from "@/app/lib/storage";
import { EmptyChatState } from "@/app/components/empty-chat-state";

const CHARACTER_META: Record<string, { avatar: string; name: string; tagline: string }> = {
  "1": { avatar: "/api/placeholder/100/100", name: "Matilda", tagline: "Hero Turned Villain" },
  matilda: { avatar: "/api/placeholder/100/100", name: "Matilda", tagline: "Hero Turned Villain" },
  "2": { avatar: "/api/placeholder/100/100", name: "Sarah", tagline: "The Accidental Roommate" },
  "3": { avatar: "/api/placeholder/100/100", name: "Viper", tagline: "Cyberpunk Hacker" },
  "4": {
    avatar: "/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg",
    name: "Seraphina Vance",
    tagline: "The Billionaire Matriarch",
  },
};

function formatTimestamp(lastUpdated: number): string {
  const diff = Date.now() - lastUpdated;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  if (days > 0) return `${days} day${days > 1 ? "s" : ""} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const mins = Math.floor(diff / (1000 * 60));
  return mins > 0 ? `${mins} min${mins > 1 ? "s" : ""} ago` : "Just now";
}

export default function ChatsPage() {
  const [chats, setChats] = useState<Array<{
    id: string;
    characterName: string;
    characterTagline: string;
    avatar: string;
    lastMessage: string;
    timestamp: string;
    messageCount: number;
    unread: boolean;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadChats = async () => {
      const all = await getAllChats();
      const characterChats = all
        .filter((c) => c.type === "character" && c.characterId)
        .map((c) => {
          const lastMsg = c.messages?.[c.messages.length - 1];
          const lastText = lastMsg?.parts?.[0]?.text ?? "No messages yet";
          const meta = CHARACTER_META[c.characterId || ""];
          return {
            id: c.characterId || c.id,
            characterName: meta?.name || c.characterId || "Character",
            characterTagline: meta?.tagline || "",
            avatar: meta?.avatar || "/api/placeholder/100/100",
            lastMessage: lastText.length > 60 ? lastText.slice(0, 60) + "…" : lastText,
            timestamp: formatTimestamp(c.lastUpdated || c.createdAt || Date.now()),
            messageCount: c.messages?.length ?? 0,
            unread: false,
          };
        });
      setChats(characterChats);
      setLoading(false);
    };
    loadChats();
  }, []);

  return (
    <div className="flex h-full min-h-[420px] flex-col">
      {/* Header */}
      <header className="pb-4">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
          Your Conversations
        </p>
        <h1 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
          Continue where you left off
        </h1>
        <p className="mt-1 max-w-md text-xs text-white/70 sm:text-sm">
          Every conversation is a new story. Pick up where you left off or start
          something new.
        </p>
      </header>

      {/* Marketing Banner - hide when empty */}
      {chats.length > 0 && (
      <div className="mb-6 rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/20 via-purple-600/10 to-transparent p-4 shadow-[0_0_30px_rgba(147,112,255,0.3)] backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-500/20">
            <Sparkles className="h-5 w-5 text-purple-300" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-white">
              Your stories are waiting
            </h3>
            <p className="mt-1 text-xs text-white/70">
              You have {chats.length} active conversation{chats.length !== 1 ? "s" : ""}. Each one is a
              unique journey—dive back in and see where it leads.
            </p>
            <Link
              href="/characters"
              className="mt-2 inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 transition-colors"
            >
              Explore new characters
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
      )}

      {/* Chat List */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
            <p className="mt-4 text-sm text-white/50">Loading conversations…</p>
          </div>
        ) : chats.length === 0 ? (
          <EmptyChatState />
        ) : (
          chats.map((chat) => (
            <Link
              key={chat.id}
              href={`/character/${chat.id}`}
              className="group block rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
            >
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-tr from-purple-500 to-blue-500">
                  <img
                    src={chat.avatar}
                    alt={chat.characterName}
                    className="h-full w-full object-cover"
                  />
                  {chat.unread && (
                    <div className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#1a0f2b] bg-purple-500" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-medium text-white truncate">
                      {chat.characterName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-white/50">
                      <Clock className="h-3 w-3" />
                      <span>{chat.timestamp}</span>
                    </div>
                  </div>
                  <p className="mt-0.5 text-xs text-white/50">
                    {chat.characterTagline}
                  </p>
                  <p className="mt-2 line-clamp-2 text-xs text-white/70">
                    {chat.lastMessage}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-white/40">
                    <span>{chat.messageCount} messages</span>
                    {chat.unread && (
                      <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-purple-300">
                        New
                      </span>
                    )}
                  </div>
                </div>

                {/* Arrow */}
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-white/30 transition group-hover:text-white/60 group-hover:translate-x-1" />
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Empty State CTA */}
      {chats.length > 0 && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
          <p className="text-xs text-white/60">
            Want to start a new conversation?
          </p>
          <Link
            href="/characters"
            className="mt-2 inline-flex items-center gap-1 text-xs text-purple-300 hover:text-purple-200 transition-colors"
          >
            Discover more characters
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}
    </div>
  );
}
