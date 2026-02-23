"use client";

import { useState } from 'react';

const REACTIONS = ['❤️', '🔥', '😈', '😍', '💀'];

interface MessageReactionsProps {
  chatId: string;
  messageIndex: number;
  currentReaction?: string;
  onReact: (reaction: string) => void;
}

export function MessageReactions({ chatId, messageIndex, currentReaction, onReact }: MessageReactionsProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [selected, setSelected] = useState(currentReaction);

  const handleReact = (reaction: string) => {
    const newReaction = reaction === selected ? undefined : reaction;
    setSelected(newReaction);
    setShowPicker(false);
    if (newReaction) onReact(newReaction);
  };

  return (
    <div className="relative">
      {/* Show current reaction or trigger */}
      {selected ? (
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="rounded-full bg-white/10 px-2 py-0.5 text-sm transition hover:bg-white/20"
        >
          {selected}
        </button>
      ) : (
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="rounded-full bg-transparent px-1.5 py-0.5 text-xs text-white/30 opacity-0 group-hover:opacity-100 transition hover:bg-white/10 hover:text-white/60"
        >
          +
        </button>
      )}

      {/* Reaction picker */}
      {showPicker && (
        <div className="absolute bottom-full mb-1 left-0 flex gap-1 rounded-full bg-[#1a1a1a] border border-white/10 p-1 shadow-[0_0_20px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-150">
          {REACTIONS.map(r => (
            <button
              key={r}
              onClick={() => handleReact(r)}
              className={`rounded-full p-1.5 text-sm transition hover:scale-125 hover:bg-white/10 ${
                r === selected ? 'bg-white/15 scale-110' : ''
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Typing indicator component
export function TypingIndicator({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <div className="flex items-center gap-1 rounded-2xl bg-white/5 px-4 py-3 border border-white/10">
        <div className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
      <span className="text-xs text-white/40">{name} is typing...</span>
    </div>
  );
}

// Read receipt component
export function ReadReceipt({ read }: { read: boolean }) {
  return (
    <span className={`text-[0.6rem] ${read ? 'text-purple-400' : 'text-white/30'}`}>
      {read ? '✓✓' : '✓'}
    </span>
  );
}
