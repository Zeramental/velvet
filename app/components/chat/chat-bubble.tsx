"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatBubbleProps {
  content: string;
  isUser: boolean;
  characterName?: string;
}

export function ChatBubble({ content, isUser, characterName }: ChatBubbleProps) {
  // Strip prefixes like **CHARACTER_NAME:** or **User:** from the start
  let processedContent = content.trim();
  
  // Remove **CHARACTER_NAME:** or **User:** patterns at the start
  const prefixPattern = /^\*\*([^*]+):\*\*\s*/;
  processedContent = processedContent.replace(prefixPattern, "");
  
  return (
    <div
      className={`flex max-w-[85%] md:max-w-[85%] flex-col gap-1 md:gap-2 rounded-2xl border border-white/10 px-3 py-2 md:px-3 md:py-2 text-sm md:text-sm leading-relaxed shadow-[0_0_18px_rgba(0,0,0,0.55)] backdrop-blur-xl ${
        isUser
          ? "bg-violet-900/20 text-white rounded-l-2xl rounded-tr-2xl"
          : "bg-transparent text-gray-100"
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Style actions (text between single asterisks) as italic gray
          // Single asterisk emphasis = actions, double asterisk = bold
          emphasis: ({ children, ...props }) => {
            const text = String(children);
            // Actions are typically short phrases in single asterisks
            // Style them as gray italic to distinguish from dialogue
            return (
              <em className="text-zinc-400 italic" {...props}>
                {children}
              </em>
            );
          },
          // Style bold text normally
          strong: ({ children, ...props }) => (
            <strong className="font-semibold" {...props}>
              {children}
            </strong>
          ),
          // Style paragraphs
          p: ({ children, ...props }) => (
            <p className="mb-2 last:mb-0 whitespace-pre-wrap" {...props}>
              {children}
            </p>
          ),
          // Style lists
          ul: ({ children, ...props }) => (
            <ul className="list-disc list-inside space-y-1 my-2" {...props}>
              {children}
            </ul>
          ),
          ol: ({ children, ...props }) => (
            <ol className="list-decimal list-inside space-y-1 my-2" {...props}>
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => (
            <li className="ml-4" {...props}>
              {children}
            </li>
          ),
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
