"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Send } from "lucide-react";
import { saveChat, loadChat, getMemoryContext, updateMemoryContext, type ChatMemory } from "@/app/lib/storage";
import { getUserSubscription, hasFeatureAccess } from "@/app/lib/subscription";

const QUICK_ACTIONS = [
  "Ice Breaker",
  "Flirting Escalation",
  "Text Response",
  "Recovery",
];

type Message = {
  id: string;
  role: "user" | "assistant";
  parts: Array<{ type: "text"; text: string }>;
};

const RIZZ_COACH_CHAT_ID = 'rizz-coach-main';

export default function RizzCoachPage() {
  const [input, setInput] = useState("");
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [typingMessage, setTypingMessage] = useState("Thinking...");
  const [error, setError] = useState<string | null>(null);
  const [subscription, setSubscription] = useState(() => getUserSubscription());
  const [isSextingMode, setIsSextingMode] = useState(false); // Toggle for Sexting Mode (requires Gold+)
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const typingIndexRef = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Load saved chat on mount
  useEffect(() => {
    const loadSavedChat = async () => {
      const savedChat = await loadChat(RIZZ_COACH_CHAT_ID);
      if (savedChat && savedChat.messages && savedChat.messages.length > 0) {
        setMessages(savedChat.messages as Message[]);
      } else {
        // Initialize with welcome message
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            parts: [{ 
              type: "text", 
              text: "Hey! I'm your Rizz Coach. I'm here to help you with ice breakers, flirting, text responses, and dating advice. What do you need help with today?" 
            }],
          },
        ]);
      }
    };
    loadSavedChat();
  }, []);

  // Save chat whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      const saveChatData = async () => {
        const chatData: ChatMemory = {
          id: RIZZ_COACH_CHAT_ID,
          type: 'rizz-coach',
          messages: messages,
          lastUpdated: Date.now(),
          createdAt: Date.now(),
        };
        await saveChat(RIZZ_COACH_CHAT_ID, chatData);
      };
      saveChatData();
    }
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isWaitingForResponse]);

  const sendMessageToAPI = async (userInput: string) => {
    // Add user message immediately
    const userMessage: Message = {
      id: `msg-${Date.now()}-user-${Math.random().toString(36).substr(2, 9)}`,
      role: "user",
      parts: [{ type: "text", text: userInput }],
    };
    setMessages((prev) => [...prev, userMessage]);
    
    // Show typing indicator
    setIsWaitingForResponse(true);
    typingIndexRef.current = 0;
    setTypingMessage("Reading...");
    
    // Cycle through typing messages
    const typingMessages = ["Reading...", "Thinking...", "Typing..."];
    
    // Clear any existing interval
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
    
    typingIntervalRef.current = setInterval(() => {
      typingIndexRef.current = (typingIndexRef.current + 1) % typingMessages.length;
      setTypingMessage(typingMessages[typingIndexRef.current]);
    }, 1500);
    
    try {
      // Build messages array for API
      const allMessages = [
        ...messages.map((msg) => ({
          role: msg.role,
          content: msg.parts?.find((p) => p.type === "text")?.text || "",
        })),
        {
          role: "user",
          content: userInput,
        },
      ];
      
      // Get memory context if available
      const memoryContext = getMemoryContext(RIZZ_COACH_CHAT_ID);
      
      const response = await fetch("/api/rizz-coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
          body: JSON.stringify({
            messages: allMessages,
            memoryContext: memoryContext,
            isSextingMode: isSextingMode,
            subscriptionTier: subscription.tier,
          }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        if (errorData.requiresUpgrade) {
          setError(errorData.error || "This feature requires an upgrade.");
          setTimeout(() => {
            window.location.href = '/pricing';
          }, 2000);
          return;
        }
        throw new Error(errorData.error || `Request failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Check for upgrade requirement
      if (data.requiresUpgrade) {
        setError(data.error || "This feature requires an upgrade.");
        setTimeout(() => {
          window.location.href = '/pricing';
        }, 2000);
        return;
      }
      
      if (data.text && typeof data.text === 'string') {
        // Add assistant message to chat
        const assistantMessage: Message = {
          id: `msg-${Date.now()}-assistant-${Math.random().toString(36).substr(2, 9)}`,
          role: "assistant",
          parts: [{ type: "text", text: data.text }],
        };
        setMessages((prev) => {
          const newMessages = [...prev, assistantMessage];
          
          // Update memory context periodically (every 5 messages)
          if (newMessages.length > 0 && newMessages.length % 5 === 0) {
            // Generate a simple summary from recent messages
            const recentMessages = newMessages.slice(-10);
            const summary = recentMessages
              .map(m => {
                const text = m.parts?.find(p => p.type === 'text')?.text || '';
                return `${m.role}: ${text.substring(0, 100)}`;
              })
              .join('\n');
            
            updateMemoryContext(RIZZ_COACH_CHAT_ID, {
              summary: summary.substring(0, 500),
              keyPoints: recentMessages
                .filter(m => m.role === 'user')
                .map(m => m.parts?.find(p => p.type === 'text')?.text || '')
                .slice(-3),
            });
          }
          
          return newMessages;
        });
      } else {
        throw new Error("No text in response");
      }
    } catch (err: any) {
      console.error("Error sending message:", err);
      setError(err.message || "Failed to send message");
      // Remove user message on error
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
    } finally {
      // Hide typing indicator
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      setIsWaitingForResponse(false);
    }
  };

  const handleQuickAction = (action: string) => {
    setSelectedAction(action);
    let prompt = "";
    
    switch (action) {
      case "Ice Breaker":
        prompt = "Give me some creative ice breakers for Tinder. I want something that stands out and gets a response.";
        break;
      case "Flirting Escalation":
        prompt = "How do I escalate the conversation in a flirty but respectful way? Give me some examples.";
        break;
      case "Text Response":
        prompt = "Help me craft a good text response. What should I say?";
        break;
      case "Recovery":
        prompt = "I sent something awkward or got a weird response. How do I recover from this?";
        break;
    }
    
    if (prompt) {
      sendMessageToAPI(prompt);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userInput = input.trim();
    if (!userInput || isWaitingForResponse) return;

    sendMessageToAPI(userInput);
    setInput("");
    setSelectedAction(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleRegenerate = () => {
    // Find the last user message
    const userMessages = messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) return;
    
    const lastUserMessage = userMessages[userMessages.length - 1];
    const lastUserText = lastUserMessage.parts?.find(p => p.type === 'text')?.text || '';
    
    if (!lastUserText) return;
    
    // Remove the last assistant message if it exists (the one we're regenerating)
    setMessages(prev => {
      const lastIndex = prev.length - 1;
      if (lastIndex >= 0 && prev[lastIndex].role === 'assistant') {
        return prev.slice(0, lastIndex);
      }
      return prev;
    });
    
    // Resend the last user message
    sendMessageToAPI(lastUserText);
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col">
      {/* Sticky top description */}
      <header className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
              Rizz Coach
            </p>
            <h1 className="mt-1 text-xl font-semibold text-white sm:text-2xl">
              Real-world confidence, without the noise.
            </h1>
            <p className="mt-1 max-w-md text-xs text-white/70 sm:text-sm">
              Drop in your chats, screenshots, or what you wish you&apos;d said.
              Velvet will help you respond with calm intent.
            </p>
          </div>
          {/* Mode Toggle - Segmented Control */}
          <div className="flex-shrink-0 flex items-center gap-1 rounded-lg border border-white/20 bg-black/40 p-1 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setIsSextingMode(false)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                !isSextingMode
                  ? "bg-white/10 text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]"
                  : "text-white/60 hover:text-white/80"
              }`}
            >
              <span>💡</span>
              <span className="hidden sm:inline">Advice</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!hasFeatureAccess(subscription.tier, 'hasRizzCoachSpicy')) {
                  setError("Dirty Talk mode requires Velvet Gold or Noir subscription.");
                  setTimeout(() => {
                    window.location.href = '/pricing';
                  }, 2000);
                  return;
                }
                setIsSextingMode(true);
              }}
              disabled={!hasFeatureAccess(subscription.tier, 'hasRizzCoachSpicy')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                isSextingMode
                  ? "bg-pink-500/20 text-pink-200 shadow-[0_0_12px_rgba(236,72,153,0.6)] border border-pink-500/30"
                  : !hasFeatureAccess(subscription.tier, 'hasRizzCoachSpicy')
                  ? "text-white/30 opacity-50 cursor-not-allowed"
                  : "text-white/60 hover:text-white/80"
              }`}
              title={!hasFeatureAccess(subscription.tier, 'hasRizzCoachSpicy') ? "Upgrade to unlock Dirty Talk mode" : undefined}
            >
              <span>🔥</span>
              <span className="hidden sm:inline">Dirty Talk</span>
            </button>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <div className="relative mt-2 flex min-h-0 flex-1 flex-col">
        {/* Message list */}
        <div 
          ref={messagesContainerRef}
          className="custom-scrollbar flex-1 space-y-3 overflow-y-auto pb-28 pt-2"
          style={{ scrollBehavior: 'smooth' }}
        >
          {messages.map((message: any) => {
            const isUser = message.role === "user";
            const textParts = message.parts?.filter((p: any) => p.type === "text") || [];
            const content = textParts.map((p: any) => p.text).join("");

            return (
              <div
                key={message.id}
                className={`flex w-full ${
                  isUser ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-3 py-2.5 text-xs sm:max-w-[70%] sm:px-3.5 sm:text-sm ${
                    isUser
                      ? "rounded-br-sm bg-gradient-to-br from-[#a97bff] via-[#8b5cff] to-[#5e2bb5] text-white shadow-[0_0_26px_rgba(151,105,255,0.7)]"
                      : "rounded-bl-sm border border-white/10 bg-white/5 text-white/90 shadow-[0_0_22px_rgba(0,0,0,0.7)] backdrop-blur-xl"
                  }`}
                >
                  <p className="whitespace-pre-line">{content}</p>
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {isWaitingForResponse && (
            <div className="flex w-full justify-start">
              <div className="max-w-[78%] rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-3 py-2.5 text-xs sm:max-w-[70%] sm:px-3.5 sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.3s]" />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.15s]" />
                  <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400" />
                  <span className="ml-2 text-xs text-gray-400">{typingMessage}</span>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="flex w-full justify-start">
              <div className="max-w-[78%] rounded-2xl rounded-bl-sm border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200 sm:max-w-[70%] sm:px-3.5 sm:text-sm">
                {typeof error === 'string' ? error : error.message || "Something went wrong. Please try again."}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Glassy bottom composer */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />

        <div className="sticky bottom-0 -mx-4 border-t border-white/10 bg-black/40 px-4 pb-3 pt-2 shadow-[0_-10px_30px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:-mx-6 sm:px-6">
          {/* Regenerate button - show if there's a conversation */}
          {messages.length > 1 && messages.some(m => m.role === 'user') && (
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isWaitingForResponse}
                className="rounded-full border border-white/18 bg-white/5 px-3 py-1.5 text-xs text-white/75 transition hover:border-white/40 hover:bg-white/10 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Regenerate
              </button>
            </div>
          )}
          
          {/* Quick Actions Chips - Show when conversation exists */}
          {messages.length > 1 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleQuickAction(label)}
                  disabled={isWaitingForResponse}
                  className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs transition ${
                    selectedAction === label
                      ? "border-purple-500/50 bg-purple-500/20 text-purple-200 shadow-[0_0_14px_rgba(162,116,255,0.7)]"
                      : "border-white/20 bg-white/5 text-white/80 hover:border-white/40 hover:bg-white/10 hover:text-white disabled:opacity-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Input bar */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-full border border-white/18 bg-white/5 px-2 py-1.5 shadow-[0_0_26px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
            <button
              type="button"
              aria-label="Upload screenshot or context"
              onClick={() => {
                // For now, just focus the input - can be extended for file upload later
                const input = document.querySelector('input[type="text"]') as HTMLInputElement;
                input?.focus();
              }}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-white/80 hover:bg-white/10 transition"
            >
              <Plus className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Paste chat or ask for advice..."
              disabled={isWaitingForResponse}
              className="flex-1 bg-transparent text-xs text-white placeholder:text-white/40 outline-none sm:text-sm disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={isWaitingForResponse || !input.trim()}
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#b48bff] via-[#9463ff] to-[#5b23c4] px-3 py-1.5 text-xs font-medium text-white shadow-[0_0_22px_rgba(151,105,255,0.8)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              <span className="hidden sm:inline">Send</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

