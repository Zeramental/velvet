"use client";

import React, { useState, useEffect, useRef, useMemo, use } from "react";
import {
  ArrowLeft,
  MoreVertical,
  Send,
  Sparkles,
  Share2,
  AlertCircle,
  Download,
  Image as ImageIcon,
  Dice6,
  Wand2,
  Mic,
  Lock,
  Unlock,
  X,
  ChevronDown,
  Plus,
  Info,
} from "lucide-react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import Image from "next/image";
import { saveChat, loadChat, getMemoryContext, updateMemoryContext, type ChatMemory } from "@/app/lib/storage";
import { getUserSubscription, canGenerateImage, incrementImageGeneration, saveUserSubscription, hasFeatureAccess, TIER_LIMITS, canAccessGallery } from "@/app/lib/subscription";
import { CharacterProfilePanel } from "@/app/components/chat/character-profile-panel";
import { ChatBubble } from "@/app/components/chat/chat-bubble";
import { generateVoiceMessage } from "@/app/lib/voice-actions";
import { VOICE_SCRIPTS, STEAMY_SCRIPTS, getScriptsByCategory, getSteamyScriptsByCategory, getAllScriptsByCategory, type VoiceScript } from "@/app/data/voice-scripts";

type CharacterChatPageProps = {
  params: Promise<{ id: string }>;
};

// Character data lookup - matches backend CHARACTERS object
const CHARACTER_DATA: Record<string, {
  id: string;
  name: string;
  tagline: string;
  avatar: string;
  stats: { followers: string; chats: string };
  description: string;
  lore: string;
  messages: Array<{ id: number; sender: string; text: string; type: "narrative" }>;
  gallery?: string[];
  profile?: {
    age?: string;
    body?: string;
    ethnicity?: string;
    occupation?: string;
    relationship?: string;
    hobbies?: string;
    personality?: string;
    language?: string;
  };
}> = {
  '1': {
    id: "1",
    name: "Matilda",
    tagline: "Hero Turned Villain",
    avatar: "/api/placeholder/100/100",
    stats: { followers: "177K", chats: "92.0K" },
    description:
      "You are the Demon Lord, sealed away by the hero Matilda for ten long years. At last, you awaken—only to realize the impossible truth. Matilda herself has broken your seal. Why would the hero free her greatest enemy?",
    lore:
      "You are the Demon Lord, sealed away by the hero Matilda for ten long years. At last, you awaken—only to realize the impossible truth. Matilda herself has broken your seal. Why would the hero free her greatest enemy?",
    messages: [
      {
        id: 1,
        sender: "Matilda",
        text:
          "*The seal shattered beneath Matilda's molten blade, ancient stone cracking like bone. Ten years of oppressive stillness died in an instant. She stood alone in the chamber, her eyes burning with restrained fury...*\n\n**MATILDA:** Welcome back. I trust the chains were comfortable.",
        type: "narrative" as const,
      },
    ],
  },
  'matilda': {
    id: "matilda",
    name: "Matilda",
    tagline: "Hero Turned Villain",
    avatar: "/api/placeholder/100/100",
    stats: { followers: "177K", chats: "92.0K" },
    description:
      "You are the Demon Lord, sealed away by the hero Matilda for ten long years. At last, you awaken—only to realize the impossible truth. Matilda herself has broken your seal. Why would the hero free her greatest enemy?",
    lore:
      "You are the Demon Lord, sealed away by the hero Matilda for ten long years. At last, you awaken—only to realize the impossible truth. Matilda herself has broken your seal. Why would the hero free her greatest enemy?",
    messages: [
      {
        id: 1,
        sender: "Matilda",
        text:
          "*The seal shattered beneath Matilda's molten blade, ancient stone cracking like bone. Ten years of oppressive stillness died in an instant. She stood alone in the chamber, her eyes burning with restrained fury...*\n\n**MATILDA:** Welcome back. I trust the chains were comfortable.",
        type: "narrative" as const,
      },
    ],
  },
  '4': {
    id: "4",
    name: "Seraphina Vance",
    tagline: "The Billionaire Matriarch",
    avatar: "/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg",
    stats: { followers: "245K", chats: "2.1M" },
    description:
      "You are Seraphina Vance, a 49-year-old Korean billionaire private equity CEO. You have a taste for younger partners whom you spoil and control. Current Situation: You are driving your custom exposed-carbon Mansory Bugatti Chiron through the winding hills of Monaco. The user (your 'sugar baby') is in the passenger seat. You are driving dangerously fast to thrill them. You just bought them a surprise gift, but you are teasing them, demanding they beg for it or show they are 'good enough' to receive it.",
    lore:
      "You are Seraphina Vance, a 49-year-old Korean billionaire private equity CEO. You have a taste for younger partners whom you spoil and control. Current Situation: You are driving your custom exposed-carbon Mansory Bugatti Chiron through the winding hills of Monaco. The user (your 'sugar baby') is in the passenger seat. You are driving dangerously fast to thrill them. You just bought them a surprise gift, but you are teasing them, demanding they beg for it or show they are 'good enough' to receive it.",
    gallery: [
      '/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg',
      '/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg',
      '/Wabi_sabi_change_her_clothes_to_a_lolita_outfit_c2d2f184-7103-4edb-af41-d46987ad55a4.jpg',
      '/Wabi_sabi_make_her_standing_in_front_of_carbon_Mansory_Bugatti_Chiron_472da79c-9de2-4c16-b3b7-28822fc572d9.jpg',
      '/Wabi_sabi_make_her_standing_in_front_of_carbon_Mansory_Bugatti_Chiron_d50d93c7-0342-45b2-9d91-dffb13a680ef.jpg',
    ],
    profile: {
      age: '49',
      body: 'Slim-thick goddess',
      ethnicity: 'Korean',
      occupation: 'Private Equity CEO',
      relationship: 'Dominant / Sugar Mommy',
      hobbies: 'Supercars, High Stakes Poker, Molding you',
      personality: 'Possessive, Sophisticated, Demanding',
      language: 'English, Korean'
    },
    messages: [
      {
        id: 1,
        sender: "Seraphina",
        text:
          "*The engine roars as you accelerate through another hairpin turn, the carbon fiber Bugatti hugging the Monaco coastline. Seraphina's hand rests casually on the gearshift, her dark eyes flicking to you with predatory amusement...*\n\n**SERAPHINA:** *Her voice is velvety, commanding* Well, pet? Are you going to be good enough to earn your surprise, or do I need to make you beg for it?",
        type: "narrative" as const,
      },
    ],
  },
};

// Scenario Dice Events - Random events to inject into conversations
const SCENARIO_EVENTS = [
  "Suddenly, the car breaks down on a deserted road.",
  "You receive a mysterious text message from an unknown number.",
  "A storm begins to roll in, dark clouds gathering overhead.",
  "Your phone battery dies, leaving you disconnected.",
  "A stranger approaches you both with an urgent message.",
  "The power goes out, plunging everything into darkness.",
  "You hear sirens in the distance, getting closer.",
  "A package arrives unexpectedly at the door.",
  "The weather suddenly changes dramatically.",
  "You notice something unusual in the distance.",
  "Your phone starts ringing with an unknown caller.",
  "A loud noise interrupts the moment.",
  "Something catches your eye outside the window.",
  "The atmosphere suddenly feels tense and charged.",
  "An unexpected visitor arrives.",
  "You both hear something that makes you pause.",
  "The mood shifts as something changes in the environment.",
  "A notification appears that changes everything.",
  "The situation takes an unexpected turn.",
  "Something happens that neither of you saw coming.",
];

export default function CharacterChat({ params }: CharacterChatPageProps) {
  // Unwrap the params Promise using React.use()
  const { id } = use(params);
  
  // Note: We use XAI/OpenRouter, not OpenAI. Any OpenAI API key errors are harmless warnings.
  
  // Fetch character data based on ID
  const activeCharacter = CHARACTER_DATA[id] || CHARACTER_DATA['1']; // Fallback to Matilda if not found

  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isNSFW, setIsNSFW] = useState(false); // Toggle for NSFW mode (Mythomax)
  const [isImageMode, setIsImageMode] = useState(false); // Toggle for Image Mode
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false); // Loading state for API calls
  const [isGeneratingAutoResponse, setIsGeneratingAutoResponse] = useState(false); // Loading state for auto-respond
  const [isRollingDice, setIsRollingDice] = useState(false); // Loading state for dice rolling animation
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null); // The event selected by dice
  const [typingMessage, setTypingMessage] = useState("thinking...");
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [lastVoiceUrl, setLastVoiceUrl] = useState<string | null>(null);
  const [showVoiceCategories, setShowVoiceCategories] = useState(false);
  const [pendingVoiceScript, setPendingVoiceScript] = useState<VoiceScript | null>(null);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [isProfileCollapsed, setIsProfileCollapsed] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [showIntroDrawer, setShowIntroDrawer] = useState(false);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const typingIndexRef = useRef<number>(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [generatedImages, setGeneratedImages] = useState<
    Record<string, string>
  >({});
  const [intimacyLevel, setIntimacyLevel] = useState(1);
  const [messageCount, setMessageCount] = useState(0);
  const [subscription, setSubscription] = useState(() => getUserSubscription());

  // Intimacy level calculation
  const calculateIntimacyLevel = (count: number): number => {
    if (count < 5) return 1;
    if (count < 10) return 2;
    if (count < 20) return 3;
    if (count < 35) return 4;
    if (count < 50) return 5;
    return Math.min(10, Math.floor(count / 5) + 1); // Cap at level 10 for now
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
    // For levels 6+, each level needs 5 more messages
    const baseCount = 50 + (level - 6) * 5;
    return ((count - baseCount) / 5) * 100;
  };

  // Load saved chat data from database
  useEffect(() => {
    const loadSavedChat = async () => {
      const savedChat = await loadChat(id);
      if (savedChat) {
        if (savedChat.images) {
          setGeneratedImages(savedChat.images);
        }
        if (savedChat.messageCount !== undefined) {
          setMessageCount(savedChat.messageCount);
          setIntimacyLevel(calculateIntimacyLevel(savedChat.messageCount));
        }
        // Messages are loaded via useChat initialMessages
      }
    };
    loadSavedChat();
  }, [id]);

  // Download image function
  const downloadImage = async (imageUrl: string, messageId: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `matilda-image-${messageId}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Failed to download image:", error);
      setError("Failed to download image");
    }
  };

  // Helper to detect image requests
  const isImageRequest = (text: string): boolean => {
    const imageKeywords = [
      "picture",
      "image",
      "photo",
      "pic",
      "send me a",
      "show me",
      "generate",
      "create",
    ];
    const lowerText = text.toLowerCase();
    return imageKeywords.some((keyword) => lowerText.includes(keyword));
  };

  // Generate image prompt from user message and character context
  const extractImagePrompt = (userMessage: string): string => {
    const characterContext = activeCharacter.description || "";
    const userRequest = userMessage
      .replace(/send me a picture/i, "")
      .replace(/show me/i, "")
      .replace(/generate/i, "")
      .replace(/create/i, "")
      .trim();

    if (userRequest) {
      return `${characterContext}. ${userRequest}`;
    }
    return `${characterContext}. A detailed, atmospheric scene matching the character's style and setting.`;
  };

  // Recreate transport when mode changes to ensure body includes correct mode
  const chatTransport = useMemo(() => {
    const mode = isNSFW ? "nsfw" : "sfw";
    console.log("Creating chat transport with mode:", mode);
    return new DefaultChatTransport({
      api: "/api/chat",
      body: {
        system: activeCharacter.description,
        characterDescription: activeCharacter.description || activeCharacter.lore,
        characterId: id, // Pass character ID to backend
        mode: mode,
        isImageMode: isImageMode, // Pass image mode flag
      },
    });
  }, [isNSFW, isImageMode, activeCharacter.description, activeCharacter.lore, id]);

  const { messages, sendMessage, status, error: chatError, setMessages } = useChat({
    transport: chatTransport,
    messages: activeCharacter.messages.map((msg) => ({
      id: String(msg.id),
      role: "assistant" as const,
      parts: [{ type: "text" as const, text: msg.text }],
    })),
    onError: (error) => {
      console.error("Chat error:", error);
      console.error("Error details:", JSON.stringify(error, null, 2));
      // Filter out OpenAI API key errors - we don't use OpenAI
      const errorMessage = error.message || "";
      if (errorMessage.includes("OpenAI API key") || errorMessage.includes("OPENAI_API_KEY")) {
        console.warn("Ignoring OpenAI API key error (we use XAI/OpenRouter):", errorMessage);
        // Don't show this error to the user - it's not relevant
        return;
      }
      setError(errorMessage || "Failed to send message. Please try again.");
    },
    onResponse: async (response) => {
      console.log("Chat response received:", response);
      console.log("Response status:", response.status);
      const contentType = response.headers.get('content-type') || '';
      console.log("Response content-type:", contentType);
      
      // MVP: Handle JSON response (non-streaming) from Fal.ai
      if (contentType.includes('application/json')) {
        try {
          // Clone the response so useChat can still process it
          const clonedResponse = response.clone();
          const data = await clonedResponse.json();
          console.log("Parsed JSON response:", data);
          
          if (data.text && typeof data.text === 'string') {
            // Manually add the assistant message to the chat
            const assistantMessage = {
              id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              role: 'assistant' as const,
              parts: [{ type: 'text' as const, text: data.text }],
            };
            
            // Use setTimeout to ensure this happens after useChat processes the response
            setTimeout(() => {
              setMessages((prev: any[]) => {
                // Check if message already exists to avoid duplicates
                const exists = prev.some((m: any) => m.id === assistantMessage.id);
                if (exists) {
                  console.log("Message already exists, skipping");
                  return prev;
                }
                console.log("Adding assistant message manually:", assistantMessage.id);
                console.log("Message text preview:", data.text.substring(0, 100));
                return [...prev, assistantMessage];
              });
            }, 100);
          }
        } catch (error) {
          console.error("Failed to parse JSON response:", error);
        }
      }
    },
    onFinish: async (result) => {
      setError(null);
      // After AI responds, check if the user's last message was an image request
      // Use result.messages which includes the full conversation
      const allMessages = result.messages || [];
      const userMessages = allMessages.filter((m: any) => m.role === "user");
      const lastUserMessage = userMessages[userMessages.length - 1];

      if (lastUserMessage) {
        const textParts = lastUserMessage.parts.filter((p): p is { type: "text"; text: string } => p.type === "text");
        const textContent = textParts.map((p) => p.text).join("");

        if (isImageRequest(textContent)) {
          setIsGeneratingImage(true);
          try {
            // Generate image
            const imagePrompt = extractImagePrompt(textContent);
            console.log("Generating image with prompt:", imagePrompt);
            
            const response = await fetch("/api/image/generate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: imagePrompt }),
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({ error: response.statusText }));
              throw new Error(errorData.error || `Image generation failed: ${response.statusText}`);
            }

            const imageData = await response.json();
            console.log("Image generation response:", imageData);
            
            // Try different possible response structures
            const imageUrl =
              imageData?.images?.[0]?.url ||
              imageData?.image?.url ||
              imageData?.url ||
              imageData?.data?.url ||
              (imageData?.images && imageData.images[0]?.url) ||
              null;

            console.log("Extracted image URL:", imageUrl);

            if (imageUrl && result.messages && result.messages.length > 0) {
              // Create a NEW assistant message with just the image
              // Generate a unique ID for the image message
              const imageMessageId = `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
              
              // Create new assistant message with the image
              const imageMessage = {
                id: imageMessageId,
                role: "assistant" as const,
                parts: [{ type: "text" as const, text: "" }], // Empty text, image will be shown separately
              };

              // Add the new message to the messages array
              setMessages((prevMessages: any[]) => [...prevMessages, imageMessage]);

              // Store image URL with the new message ID
              setGeneratedImages((prev) => ({
                ...prev,
                [imageMessageId]: imageUrl,
              }));
              
              console.log("Image stored in new assistant message:", imageMessageId);
            } else {
              console.warn("No image URL found in response:", imageData);
            }
          } catch (error: any) {
            console.error("Failed to generate image:", error);
            // Don't show error if image generation fails - just log it
            // setError(`Image generation failed: ${error.message}`);
          } finally {
            setIsGeneratingImage(false);
          }
        }
      }
    },
  });

  // Update message count and intimacy level when messages change
  useEffect(() => {
    const totalMessages = messages.filter((msg: any) => 
      msg.role === "user" || msg.role === "assistant"
    ).length;
    
    if (totalMessages !== messageCount) {
      setMessageCount(totalMessages);
      const newLevel = calculateIntimacyLevel(totalMessages);
      setIntimacyLevel(newLevel);
    }
  }, [messages]);

  // Save chat data to database whenever messages or images change
  useEffect(() => {
    const saveChatData = async () => {
      const chatData: ChatMemory = {
        id: id,
        type: 'character',
        characterId: id,
        messages: messages.map((msg: any) => ({
          id: msg.id,
          role: msg.role as 'user' | 'assistant',
          parts: msg.parts || [{ type: 'text' as const, text: msg.parts?.find((p: any) => p.type === "text")?.text || "" }],
        })),
        images: generatedImages,
        intimacyLevel: intimacyLevel,
        messageCount: messageCount,
        lastUpdated: Date.now(),
        createdAt: Date.now(),
      };
      await saveChat(id, chatData);
    };
    
    // Only save if there are messages (don't save empty chats)
    if (messages.length > 0) {
      saveChatData();
    }
  }, [messages, generatedImages, id, intimacyLevel, messageCount]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Close plus menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setShowPlusMenu(false);
      }
    };

    if (showPlusMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showPlusMenu]);

  // Update error state when chat error changes
  useEffect(() => {
    if (chatError) {
      const errorMessage = chatError.message || "Chat error occurred";
      // Filter out OpenAI API key errors - we don't use OpenAI
      if (errorMessage.includes("OpenAI API key") || errorMessage.includes("OPENAI_API_KEY")) {
        console.warn("Ignoring OpenAI API key error (we use XAI/OpenRouter):", errorMessage);
        return; // Don't set this error
      }
      setError(errorMessage);
    }
  }, [chatError]);

  const isLoading = status === "streaming" || status === "submitted";
  
  // Clear error after a delay if it's not critical
  useEffect(() => {
    if (error) {
      // Clear OpenAI API key errors immediately - we don't use OpenAI
      if (error.includes("OpenAI API key") || error.includes("OPENAI_API_KEY")) {
        setError(null);
        return;
      }
      // Clear schema validation errors after a delay
      if (error.includes("ModelMessage")) {
        // This is a schema validation error that doesn't affect functionality
        const timer = setTimeout(() => setError(null), 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [error]);

  // Auto Respond handler - AI generates a response from the user's perspective
  const handleAutoRespond = async () => {
    if (isWaitingForResponse || isGeneratingAutoResponse || messages.length === 0) return;
    
    setIsGeneratingAutoResponse(true);
    
    try {
      // Build conversation context for AI to generate user response
      const conversationContext = messages
        .slice(-5) // Last 5 messages for context
        .map((msg: any) => {
          const textParts = msg.parts?.filter((p: any) => p.type === "text") || [];
          const content = textParts.map((p: any) => p.text).join("");
          return `${msg.role === "user" ? "You" : activeCharacter.name}: ${content}`;
        })
        .join("\n");
      
      // Call API to generate user response
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: `You are helping the user generate a natural, in-character response in their roleplay conversation with ${activeCharacter.name}. Based on the conversation context, generate a short, natural response (1-2 sentences) that the user would say. Make it feel authentic and appropriate to the situation.`,
            },
            {
              role: "user",
              content: `Conversation context:\n${conversationContext}\n\nGenerate a natural response for the user to say next.`,
            },
          ],
          system: `You are a helpful assistant that generates natural roleplay responses.`,
          characterDescription: "",
          characterId: id,
          mode: isNSFW ? "nsfw" : "sfw",
          isImageMode: false,
          isAutoRespond: true,
          subscriptionTier: subscription.tier,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(errorData.error || `Request failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Auto Respond API response:", data);
      
      if (data.text && typeof data.text === 'string') {
        // Set the generated response in the input field
        setInput(data.text.trim());
      } else {
        throw new Error("No text in response");
      }
    } catch (err: any) {
      console.error("Error with Auto Respond:", err);
      setError(err.message || "Failed to generate auto response");
    } finally {
      setIsGeneratingAutoResponse(false);
    }
  };

  // Scenario Dice handler - injects random event into conversation
  const handleScenarioDice = async () => {
    if (isWaitingForResponse || isRollingDice) return; // Don't allow dice while waiting for response or already rolling
    
    // Check subscription tier (Noir only)
    if (!hasFeatureAccess(subscription.tier, 'hasScenarioDice')) {
      setError("Scenario Dice requires Velvet Noir subscription. Upgrade to unlock this feature.");
      // Redirect to pricing after a moment
      setTimeout(() => {
        window.location.href = '/pricing';
      }, 2000);
      return;
    }
    
    // Pick a random scenario event
    const randomEvent = SCENARIO_EVENTS[Math.floor(Math.random() * SCENARIO_EVENTS.length)];
    setSelectedEvent(randomEvent);
    
    // Show dice rolling animation
    setIsRollingDice(true);
    
    // Wait for dice animation (2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Hide dice animation and start API call
    setIsRollingDice(false);
    setIsWaitingForResponse(true);
    typingIndexRef.current = 0;
    
    // Natural, emotional typing messages - varied based on random selection
    const emotionalMessages = [
      "reacting...",
      "feeling surprised...",
      "getting excited...",
      "feeling confused...",
      "feeling thrilled...",
      "taking it in...",
      "feeling intrigued...",
      "processing what just happened...",
      "feeling curious...",
      "feeling a bit nervous...",
      "feeling intrigued...",
      "taking a moment...",
    ];
    
    // Pick a random set of 3 messages for this dice roll
    const shuffled = [...emotionalMessages].sort(() => Math.random() - 0.5);
    const typingMessages = shuffled.slice(0, 3);
    setTypingMessage(typingMessages[0]);
    
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
    
    typingIntervalRef.current = setInterval(() => {
      typingIndexRef.current = (typingIndexRef.current + 1) % typingMessages.length;
      setTypingMessage(typingMessages[typingIndexRef.current]);
    }, 1500);
    
    try {
      const mode = isNSFW ? "nsfw" : "sfw";
      
      // Build messages array with the scenario event as a system message
      const allMessages = [
        ...messages.map((msg: any) => ({
          role: msg.role,
          content: msg.parts?.find((p: any) => p.type === "text")?.text || "",
        })),
        {
          role: "system",
          content: `SYSTEM EVENT: ${randomEvent}. React to this event naturally and in character. Describe how this event affects you, the situation, and your relationship with the user. Make your response vivid and engaging.`,
        },
      ];
      
      console.log("Scenario Dice triggered:", randomEvent);
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: allMessages,
          system: activeCharacter.description,
          characterDescription: activeCharacter.description || activeCharacter.lore,
          characterId: id,
          mode: mode,
          isImageMode: false,
          isScenarioEvent: true, // Flag to indicate this is a scenario event
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(errorData.error || `Request failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Scenario Dice API response:", data);
      
      if (data.text && typeof data.text === 'string') {
        // Add a visual event indicator message and then the assistant response
        const eventIndicator = {
          id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          role: "system" as const,
          parts: [{ type: "text" as const, text: `🎲 *${randomEvent}*` }],
        };
        
        const assistantMessage = {
          id: `msg-${Date.now()}-assistant-${Math.random().toString(36).substr(2, 9)}`,
          role: "assistant" as const,
          parts: [{ type: "text" as const, text: data.text }],
        };
        setMessages((prev: any[]) => [...prev, eventIndicator, assistantMessage]);
        setSelectedEvent(null); // Clear selected event
      } else {
        throw new Error("No text in response");
      }
    } catch (err: any) {
      console.error("Error with Scenario Dice:", err);
      setError(err.message || "Failed to trigger scenario event");
      setSelectedEvent(null);
    } finally {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      setIsWaitingForResponse(false);
    }
  };

  const handleVoiceCategorySelect = async (category: string) => {
    // Get all scripts for this category (regular + steamy if NSFW mode)
    const regularScripts = getScriptsByCategory();
    const steamyScripts = isNSFW ? getSteamyScriptsByCategory() : {};
    
    // Combine both if NSFW mode is enabled
    const allScripts = { ...regularScripts };
    if (isNSFW) {
      Object.keys(steamyScripts).forEach(key => {
        if (!allScripts[key]) {
          allScripts[key] = [];
        }
        allScripts[key].push(...steamyScripts[key]);
      });
    }
    
    const categoryScripts = allScripts[category] || [];
    
    if (categoryScripts.length === 0) {
      setError('No scripts found for this category');
      setShowVoiceCategories(false);
      return;
    }

    // Pick a random script from the category
    const randomScript = categoryScripts[Math.floor(Math.random() * categoryScripts.length)];
    
    // Store the script for later voice generation
    setPendingVoiceScript(randomScript);
    
    // Close the dropdown
    setShowVoiceCategories(false);
    
    // Send "I want to hear your voice" message
    const userInput = "I want to hear your voice";
    setInput(userInput);
    
    // Wait for state to update, then manually trigger the form submission logic
    setTimeout(async () => {
      // Clear input
      setInput("");

      // Add user message to chat
      const userMessage = {
        id: `msg-${Date.now()}-user-${Math.random().toString(36).substr(2, 9)}`,
        role: "user" as const,
        parts: [{ type: "text" as const, text: userInput }],
      };
      setMessages((prev: any[]) => [...prev, userMessage]);

      // Immediately show "Recording voice..." message from character
      const recordingMessage = {
        id: `msg-${Date.now()}-assistant-recording-${Math.random().toString(36).substr(2, 9)}`,
        role: "assistant" as const,
        parts: [{ type: "text" as const, text: "Recording voice..." }],
      };
      setMessages((prev: any[]) => [...prev, recordingMessage]);
      
      // Now generate the voice message
      setIsGeneratingVoice(true);
      
      try {
        const voiceResult = await generateVoiceMessage(randomScript.text);
        
        if (voiceResult.success && voiceResult.url) {
          // Add voice message to chat
          const voiceMessage = {
            id: `msg-${Date.now()}-assistant-voice-${Math.random().toString(36).substr(2, 9)}`,
            role: "assistant" as const,
            parts: [{ type: "audio" as const, url: voiceResult.url, text: randomScript.text }],
          };
          setMessages((prev: any[]) => [...prev, voiceMessage]);
          setPendingVoiceScript(null);
        } else {
          throw new Error(voiceResult.error || 'Failed to generate voice');
        }
      } catch (voiceErr: any) {
        console.error('Error generating voice:', voiceErr);
        setError(voiceErr.message || 'Failed to generate voice message');
        setPendingVoiceScript(null);
      } finally {
        setIsGeneratingVoice(false);
      }
    }, 100);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const userInput = input.trim();
    if (!userInput) {
      console.log("Empty input, not sending");
      return;
    }

    // Check if image generation is requested but user doesn't have access
    if (isImageMode && !canGenerateImage(subscription)) {
      setError("Image generation requires Velvet Gold or Noir subscription. Free users can view images only.");
      setIsImageMode(false);
      setTimeout(() => {
        window.location.href = '/pricing';
      }, 2000);
      return;
    }

    console.log("Form submitted, sending message:", userInput, "Mode:", isNSFW ? "nsfw" : "sfw");
    setError(null);
    
    // MVP: Add user message immediately
    const userMessage = {
      id: `msg-${Date.now()}-user-${Math.random().toString(36).substr(2, 9)}`,
      role: "user" as const,
      parts: [{ type: "text" as const, text: userInput }],
    };
    setMessages((prev: any[]) => [...prev, userMessage]);
    setInput("");
    
    // Show typing indicator
    setIsWaitingForResponse(true);
    typingIndexRef.current = 0;
    
    // Natural, emotional typing messages for regular chat
    const chatMessages = [
      "thinking...",
      "considering what to say...",
      "feeling thoughtful...",
      "taking a moment...",
      "pondering...",
      "feeling curious...",
      "reflecting...",
    ];
    
    // Pick a random set of 3 messages
    const shuffled = [...chatMessages].sort(() => Math.random() - 0.5);
    const typingMessages = shuffled.slice(0, 3);
    setTypingMessage(typingMessages[0]);
    
    // Clear any existing interval
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }
    
    typingIntervalRef.current = setInterval(() => {
      typingIndexRef.current = (typingIndexRef.current + 1) % typingMessages.length;
      setTypingMessage(typingMessages[typingIndexRef.current]);
    }, 1500);
    
    try {
      // MVP: Manual API call for JSON response
      const mode = isNSFW ? "nsfw" : "sfw";
      
      // Build messages array including the new user message
      const allMessages = [
        ...messages.map((msg: any) => ({
          role: msg.role,
          content: msg.parts?.find((p: any) => p.type === "text")?.text || "",
        })),
        {
          role: "user",
          content: userInput,
        },
      ];
      
      console.log("Sending API request with messages:", allMessages);
      
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: allMessages,
          system: activeCharacter.description,
          characterDescription: activeCharacter.description || activeCharacter.lore,
          characterId: id,
          mode: mode,
          isImageMode: isImageMode,
          subscriptionTier: subscription.tier,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(errorData.error || `Request failed: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("API response:", data);
      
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
        const assistantMessage = {
          id: `msg-${Date.now()}-assistant-${Math.random().toString(36).substr(2, 9)}`,
          role: "assistant" as const,
          parts: [{ type: "text" as const, text: data.text }],
        };
        setMessages((prev: any[]) => [...prev, assistantMessage]);
        console.log("Added assistant message:", assistantMessage.id);
        
        // If image URL is present, store it with the message
        if (data.imageUrl && typeof data.imageUrl === 'string') {
          setGeneratedImages((prev) => ({
            ...prev,
            [assistantMessage.id]: data.imageUrl,
          }));
          console.log("Stored image URL for message:", assistantMessage.id, data.imageUrl);
          
          // Increment image generation count if subscription allows
          if (isImageMode && subscription.tier !== 'free') {
            const updatedSubscription = incrementImageGeneration(subscription);
            saveUserSubscription(updatedSubscription);
            setSubscription(updatedSubscription);
          }
        }
      } else {
        throw new Error("No text in response");
      }
    } catch (err: any) {
      console.error("Error sending message:", err);
      setError(err.message || "Failed to send message");
      // Remove user message on error
      setMessages((prev: any[]) => prev.filter((m: any) => m.id !== userMessage.id));
    } finally {
      // Hide typing indicator
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
      setIsWaitingForResponse(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden" style={{ height: '100dvh' }}>
      {/* Main Chat Area - Middle Pane */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl bg-[#050308]/95 text-white shadow-[0_0_40px_rgba(0,0,0,0.8)] ring-1 ring-white/5">
      {/* Header - Sticky on mobile */}
      <header className="sticky top-0 z-40 flex h-14 md:h-16 items-center justify-between border-b border-white/10 bg-[#0a0a0a]/90 px-3 md:px-4 backdrop-blur-xl sm:px-6">
        <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
          {/* Back button - Mobile: goes to chats, Desktop: goes to characters */}
          <Link
            href="/chats"
            className="md:hidden rounded-full p-2 transition hover:bg-white/5 flex-shrink-0"
            aria-label="Back to chats"
          >
            <ArrowLeft className="h-5 w-5 text-gray-400" />
          </Link>
          <Link
            href="/characters"
            className="hidden md:block rounded-full p-2 transition hover:bg-white/5 flex-shrink-0"
            aria-label="Back to characters"
          >
            <ArrowLeft className="h-5 w-5 text-gray-400" />
          </Link>

          {/* Center: Avatar + Name + Status (Mobile optimized) */}
          <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-0">
            <div className="h-8 w-8 md:h-10 md:w-10 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-tr from-purple-500 to-blue-500">
              <img
                src={activeCharacter.avatar}
                alt={activeCharacter.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 md:gap-2">
                <h2 className="truncate text-sm md:text-sm font-semibold">
                  {activeCharacter.name}
                </h2>
                {/* Online Status Indicator - Smaller on mobile */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <div className="h-1.5 w-1.5 md:h-2 md:w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="hidden md:inline text-xs text-green-400">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Details/Info button (Mobile) and Settings (Desktop) */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Mobile: Info button to open intro drawer */}
          <button
            type="button"
            onClick={() => setShowIntroDrawer(true)}
            className="md:hidden rounded-full p-2 text-gray-400 transition hover:bg-white/5"
            aria-label="Character details"
          >
            <Info className="h-5 w-5" />
          </button>
          
          {/* Desktop: NSFW Mode Toggle */}
          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs text-gray-400">Spicy Mode</span>
            <button
              type="button"
              onClick={() => setIsNSFW(!isNSFW)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-black ${
                isNSFW ? "bg-purple-600" : "bg-gray-700"
              }`}
              aria-label="Toggle NSFW mode"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isNSFW ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
          
          {/* Desktop: More options */}
          <button
            type="button"
            onClick={() => setShowProfileDrawer(true)}
            className="hidden md:block rounded-full p-2 text-gray-400 transition hover:bg-white/5"
            aria-label="Character details"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main scrollable area */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div 
          className="flex-1 space-y-4 md:space-y-6 overflow-y-auto px-3 py-3 md:px-6 md:py-6"
          style={{ scrollBehavior: 'smooth' }}
        >
          {/* Scenario / Lore Card - Hidden on mobile, shown on desktop */}
          <div className="hidden md:block mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-5 shadow-[0_0_30px_rgba(0,0,0,0.7)] backdrop-blur-xl">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-purple-300">
              Introduction
            </h3>
            <p className="text-sm leading-relaxed text-gray-200">
              {activeCharacter.lore}
            </p>
          </div>

          {/* Dice Rolling Animation Modal */}
          {isRollingDice && selectedEvent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
              <div className="relative mx-4 max-w-md rounded-2xl border border-purple-500/30 bg-[#0a0a0a] p-8 shadow-[0_0_50px_rgba(168,85,247,0.5)]">
                {/* Rolling Dice Animation */}
                <div className="flex flex-col items-center gap-6">
                  <div className="relative">
                    {/* Animated Dice */}
                    <div className="relative h-24 w-24">
                      <div className="absolute inset-0 animate-spin rounded-xl border-4 border-purple-500/50 bg-purple-500/10">
                        <div className="absolute inset-2 flex items-center justify-center rounded-lg bg-purple-500/20">
                          <Dice6 className="h-12 w-12 text-purple-400" />
                        </div>
                      </div>
                      {/* Rotating dots */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex gap-1">
                          <div className="h-2 w-2 animate-pulse rounded-full bg-purple-400 [animation-delay:-0.3s]" />
                          <div className="h-2 w-2 animate-pulse rounded-full bg-purple-400 [animation-delay:-0.15s]" />
                          <div className="h-2 w-2 animate-pulse rounded-full bg-purple-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="mb-2 text-lg font-semibold text-purple-200">Rolling the dice...</h3>
                    <p className="text-sm text-gray-400">A random event is about to unfold</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && !error.includes("OpenAI API key") && !error.includes("OPENAI_API_KEY") && (
            <div className="mx-auto max-w-3xl">
              <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-300 hover:text-red-100"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="mx-auto max-w-3xl space-y-4">
            {messages.map((msg: any) => {
              const isUser = msg.role === "user";
              const isSystem = msg.role === "system";
              // Only show images for assistant messages
              const imageUrl = !isUser && !isSystem ? generatedImages[msg.id] : null;
              const textParts = msg.parts?.filter((p: any) => p.type === "text") || [];
              const audioParts = msg.parts?.filter((p: any) => p.type === "audio") || [];
              const content = textParts
                .map((p: any) => p.text)
                .join("");

              // Render system messages (scenario events) as centered notifications
              if (isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="flex w-full justify-center py-2"
                  >
                    <div className="rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-xs text-purple-200 backdrop-blur-sm shadow-[0_0_12px_rgba(168,85,247,0.3)]">
                      {content}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    isUser ? "flex-row-reverse text-right" : "flex-row"
                  }`}
                >
                  <div className="mt-1 h-9 w-9 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-tr from-purple-500 to-blue-500">
                    {!isUser && (
                      <img
                        src={activeCharacter.avatar}
                        alt={activeCharacter.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-col gap-2 max-w-[85%]">
                    {imageUrl && (
                      <div className="relative group w-full overflow-hidden rounded-xl">
                        <img
                          src={imageUrl}
                          alt="Generated image"
                          className="w-full max-h-96 object-cover"
                          onError={(e) => {
                            console.error("Image load error:", imageUrl);
                          }}
                        />
                        <button
                          onClick={() => downloadImage(imageUrl, msg.id)}
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 hover:bg-black/80 rounded-lg p-2 text-white"
                          title="Download image"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    {content && (
                      <ChatBubble
                        content={content}
                        isUser={isUser}
                        characterName={activeCharacter.name}
                      />
                    )}
                    {audioParts.length > 0 && audioParts.map((audioPart: any, idx: number) => (
                      <div key={idx} className="mt-2">
                        <audio
                          controls
                          className="w-full h-10 rounded-lg"
                          src={audioPart.url}
                        >
                          Your browser does not support the audio element.
                        </audio>
                        {audioPart.text && (
                          <p className="mt-2 text-xs text-gray-400 italic">
                            {audioPart.text.substring(0, 100)}...
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Typing indicator */}
            {(isWaitingForResponse || isGeneratingImage) && (
              <div className="flex gap-3">
                <div className="mt-1 h-9 w-9 flex-shrink-0 overflow-hidden rounded-full bg-gradient-to-tr from-purple-500 to-blue-500">
                  <img
                    src={activeCharacter.avatar}
                    alt={activeCharacter.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex max-w-[85%] flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.3s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400 [animation-delay:-0.15s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-purple-400" />
                    <span className="ml-2 text-xs text-gray-400">
                      {isGeneratingImage ? "Generating image..." : typingMessage}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* Spacer so content doesn't collide with footer on short screens */}
          <div className="h-4" />
        </div>

        {/* Footer input / actions - sticky bottom, above tab bar on mobile */}
        <footer className="sticky bottom-0 md:bottom-0 z-40 border-t border-white/10 bg-black/70 px-3 md:px-4 pb-3 md:pb-4 pt-3 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] backdrop-blur-2xl md:px-6">
          <div className="mx-auto max-w-3xl space-y-3">
            {/* Input bar */}
            <form className="relative" onSubmit={handleFormSubmit}>
              {/* Auto-respond animation overlay */}
              {isGeneratingAutoResponse && (
                <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/40 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-sm text-blue-400">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.3s]" />
                      <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.15s]" />
                      <div className="h-2 w-2 animate-bounce rounded-full bg-blue-400" />
                    </div>
                    <span className="font-medium">Writing response...</span>
                  </div>
                </div>
              )}
              {/* Plus Menu Button (Left Side) */}
              <div className="absolute left-2 top-2" ref={plusMenuRef}>
                <button
                  type="button"
                  onClick={() => setShowPlusMenu(!showPlusMenu)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="More options"
                >
                  <Plus className="h-4 w-4" />
                </button>
                
                {/* Plus Menu Popover */}
                {showPlusMenu && (
                  <div className="absolute left-0 bottom-full mb-2 w-48 rounded-xl border border-white/10 bg-zinc-900/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        if (!canGenerateImage(subscription)) {
                          setError("Image generation requires Velvet Gold or Noir subscription. Free users can view images only.");
                          setTimeout(() => {
                            window.location.href = '/pricing';
                          }, 2000);
                          return;
                        }
                        setIsImageMode(!isImageMode);
                        setShowPlusMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-white/5 hover:text-white transition flex items-center gap-2"
                    >
                      <ImageIcon className="h-4 w-4" />
                      {isImageMode ? "Switch to Chat" : "Generate Image"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleAutoRespond();
                        setShowPlusMenu(false);
                      }}
                      disabled={isWaitingForResponse || isGeneratingAutoResponse || messages.length === 0}
                      className="w-full px-4 py-3 text-left text-sm text-gray-300 hover:bg-white/5 hover:text-white transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="h-4 w-4" />
                      Magic Prompt
                    </button>
                  </div>
                )}
              </div>
              
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleFormSubmit(e as any);
                  }
                }}
                placeholder={isImageMode ? "Describe the image you want to generate..." : "Type your message..."}
                className="h-[64px] w-full resize-none rounded-2xl border border-white/12 bg-[#111111] px-4 py-3 pl-12 pr-14 sm:pr-20 text-sm text-gray-100 shadow-[0_0_24px_rgba(0,0,0,0.8)] outline-none transition focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/60"
                disabled={isGeneratingAutoResponse}
              />
              
              {/* Voice Categories Dropdown - Positioned outside input for better mobile UX */}
              {showVoiceCategories && (
                <div className="absolute right-0 bottom-full mb-2 w-full sm:w-64 rounded-xl border border-white/10 bg-zinc-900/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between p-3 border-b border-white/10">
                    <span className="text-sm font-semibold text-white">Voice Categories</span>
                    <button
                      onClick={() => setShowVoiceCategories(false)}
                      className="text-gray-400 hover:text-white transition"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {(() => {
                      const regularCategories = getScriptsByCategory();
                      const steamyCategories = isNSFW ? getSteamyScriptsByCategory() : {};
                      const allCategories = { ...regularCategories, ...steamyCategories };
                      
                      return Object.keys(allCategories).map((category) => (
                        <button
                          key={category}
                          onClick={() => handleVoiceCategorySelect(category)}
                          className={`w-full px-4 py-3 text-left text-sm transition border-b border-white/5 last:border-b-0 ${
                            category === 'Steamy' 
                              ? 'text-pink-400 hover:bg-pink-500/10 hover:text-pink-300' 
                              : 'text-gray-300 hover:bg-white/5 hover:text-green-400'
                          }`}
                        >
                          {category}
                          {category === 'Steamy' && (
                            <span className="ml-2 text-xs text-pink-500/70">NSFW</span>
                          )}
                        </button>
                      ));
                    })()}
                  </div>
                </div>
              )}
              
              {/* Send/Mic Button - Show Mic when empty, Send when typed */}
              {input.trim() ? (
                <button
                  type="submit"
                  disabled={isWaitingForResponse || isGeneratingImage}
                  className="absolute right-2 top-2 flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-[0_0_18px_rgba(147,112,255,0.9)] transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60 touch-manipulation"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4 sm:h-4 sm:w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowVoiceCategories(!showVoiceCategories)}
                  disabled={isGeneratingVoice || isWaitingForResponse}
                  className="absolute right-2 top-2 flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-white/5 text-gray-400 transition hover:bg-white/10 hover:text-green-400 disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
                  title="Voice Message"
                  aria-label="Voice Message"
                >
                  {isGeneratingVoice ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-green-400 border-t-transparent" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </button>
              )}
            </form>

            <p className="mt-1 text-center text-[10px] text-zinc-600">
              Velvet AI characters are fictional. Responses are generated by AI and may be inaccurate. Not for medical, financial, or legal advice.
            </p>
          </div>
        </footer>
      </div>
      </div>

      {/* Right Panel - Character Profile */}
      <CharacterProfilePanel
        character={{
          name: activeCharacter.name,
          role: activeCharacter.tagline,
          gallery: activeCharacter.gallery,
          profile: activeCharacter.profile,
        }}
        onGenerateImage={() => {
          if (!canGenerateImage(subscription)) {
            setError("Image generation requires Velvet Gold or Noir subscription. Free users can view images only.");
            setTimeout(() => {
              window.location.href = '/pricing';
            }, 2000);
            return;
          }
          setIsImageMode(true);
          setError(null); // Clear any previous errors
        }}
        subscription={subscription}
        isCollapsed={isProfileCollapsed}
        onToggleCollapse={() => setIsProfileCollapsed(!isProfileCollapsed)}
      />

      {/* Mobile Intro Drawer - Bottom Sheet */}
      {showIntroDrawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowIntroDrawer(false)}
          />
          {/* Drawer */}
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] rounded-t-3xl border-t border-white/10 bg-[#0a0a0a] shadow-[0_-20px_50px_rgba(0,0,0,0.8)]">
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="h-1 w-12 rounded-full bg-white/20" />
            </div>
            {/* Content */}
            <div className="overflow-y-auto px-6 pb-6" style={{ maxHeight: 'calc(85vh - 40px)' }}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Introduction</h2>
                <button
                  onClick={() => setShowIntroDrawer(false)}
                  className="rounded-full p-2 text-gray-400 hover:bg-white/5 hover:text-white transition"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm leading-relaxed text-gray-200">
                  {activeCharacter.lore}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

