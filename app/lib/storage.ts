// Storage utility for chat memory and content persistence
// Uses database storage with localStorage as fallback

import {
  saveChatToDB,
  loadChatFromDB,
  getAllChatsFromDB,
  deleteChatFromDB,
  updateMemoryContextInDB,
} from "./db-storage";

export interface ChatMemory {
  id: string;
  type: 'character' | 'rizz-coach';
  characterId?: string;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    parts: Array<{ type: 'text'; text: string }>;
  }>;
  images?: Record<string, string>;
  context?: {
    summary?: string;
    keyPoints?: string[];
    preferences?: Record<string, any>;
  };
  intimacyLevel?: number; // Level based on message count
  messageCount?: number; // Total message count for this chat
  lastUpdated: number;
  createdAt: number;
}

export interface MemoryContext {
  summary: string;
  keyPoints: string[];
  userPreferences?: Record<string, any>;
  conversationHistory?: string[];
}

// Get all chats for a user (from database, with localStorage fallback)
export async function getAllChats(): Promise<ChatMemory[]> {
  try {
    // Try database first
    const dbChats = await getAllChatsFromDB();
    if (dbChats.length > 0) {
      return dbChats;
    }
  } catch (error) {
    console.warn('Error loading chats from DB, falling back to localStorage:', error);
  }

  // Fallback to localStorage
  if (typeof window === 'undefined') return [];
  
  try {
    const chats: ChatMemory[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('chat-')) {
        const data = localStorage.getItem(key);
        if (data) {
          try {
            const parsed = JSON.parse(data);
            if (parsed.messages && Array.isArray(parsed.messages)) {
              chats.push(parsed);
            }
          } catch (e) {
            console.warn('Failed to parse chat:', key, e);
          }
        }
      }
    }
    return chats.sort((a, b) => (b.lastUpdated || 0) - (a.lastUpdated || 0));
  } catch (error) {
    console.error('Error getting all chats:', error);
    return [];
  }
}

// Save chat to database (with localStorage fallback)
export async function saveChat(chatId: string, data: ChatMemory): Promise<void> {
  const chatData: ChatMemory = {
    ...data,
    id: chatId,
    lastUpdated: Date.now(),
    createdAt: data.createdAt || Date.now(),
  };

  // Try database first
  try {
    const success = await saveChatToDB(chatId, chatData);
    if (success) {
      // Also save to localStorage as backup
      if (typeof window !== 'undefined') {
        localStorage.setItem(`chat-${chatId}`, JSON.stringify(chatData));
      }
      return;
    }
  } catch (error) {
    console.warn('Error saving chat to DB, using localStorage:', error);
  }

  // Fallback to localStorage
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(`chat-${chatId}`, JSON.stringify(chatData));
  } catch (error) {
    console.error('Error saving chat to localStorage:', error);
  }
}

// Load chat from database (with localStorage fallback)
export async function loadChat(chatId: string): Promise<ChatMemory | null> {
  // Try database first
  try {
    const dbChat = await loadChatFromDB(chatId);
    if (dbChat) {
      return dbChat;
    }
  } catch (error) {
    console.warn('Error loading chat from DB, falling back to localStorage:', error);
  }

  // Fallback to localStorage
  if (typeof window === 'undefined') return null;
  
  try {
    const data = localStorage.getItem(`chat-${chatId}`);
    if (data) {
      return JSON.parse(data) as ChatMemory;
    }
  } catch (error) {
    console.error('Error loading chat from localStorage:', error);
  }
  return null;
}

// Delete chat from database and localStorage
export async function deleteChat(chatId: string): Promise<void> {
  // Delete from database
  try {
    await deleteChatFromDB(chatId);
  } catch (error) {
    console.warn('Error deleting chat from DB:', error);
  }

  // Also delete from localStorage
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(`chat-${chatId}`);
  } catch (error) {
    console.error('Error deleting chat from localStorage:', error);
  }
}

// Update memory context for a chat
export async function updateMemoryContext(chatId: string, context: MemoryContext): Promise<void> {
  // Try database first
  try {
    const success = await updateMemoryContextInDB(chatId, context);
    if (success) {
      // Also update localStorage
      const chat = await loadChat(chatId);
      if (chat) {
        chat.context = {
          summary: context.summary,
          keyPoints: context.keyPoints,
          preferences: context.userPreferences,
        };
        await saveChat(chatId, chat);
      }
      return;
    }
  } catch (error) {
    console.warn('Error updating memory context in DB:', error);
  }

  // Fallback to localStorage
  const chat = await loadChat(chatId);
  if (chat) {
    chat.context = {
      summary: context.summary,
      keyPoints: context.keyPoints,
      preferences: context.userPreferences,
    };
    await saveChat(chatId, chat);
  }
}

// Get memory context for a chat
export async function getMemoryContext(chatId: string): Promise<MemoryContext | null> {
  const chat = await loadChat(chatId);
  if (chat?.context) {
    return {
      summary: chat.context.summary || '',
      keyPoints: chat.context.keyPoints || [],
      userPreferences: chat.context.preferences,
    };
  }
  return null;
}
