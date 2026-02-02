// Database storage utility for persistent data storage using Supabase
import { createClient } from "@/utils/supabase/client";
import type { ChatMemory, MemoryContext } from "./storage";

// ============================================
// CHAT STORAGE FUNCTIONS
// ============================================

/**
 * Save a chat to the database
 */
export async function saveChatToDB(chatId: string, data: ChatMemory): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return false;
    }

    const chatData = {
      id: chatId,
      user_id: user.id,
      type: data.type,
      character_id: data.characterId || null,
      messages: data.messages,
      images: data.images || {},
      context: data.context || {},
      intimacy_level: data.intimacyLevel || 0,
      message_count: data.messageCount || 0,
      last_updated: new Date().toISOString(),
      created_at: data.createdAt ? new Date(data.createdAt).toISOString() : new Date().toISOString(),
    };

    // Upsert chat (insert or update if exists)
    const { error } = await supabase
      .from("chats")
      .upsert(chatData, {
        onConflict: "id",
      });

    if (error) {
      console.error("Error saving chat to DB:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in saveChatToDB:", error);
    return false;
  }
}

/**
 * Load a chat from the database
 */
export async function loadChatFromDB(chatId: string): Promise<ChatMemory | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return null;
    }

    const { data, error } = await supabase
      .from("chats")
      .select("*")
      .eq("id", chatId)
      .eq("user_id", user.id)
      .single();

    if (error || !data) {
      console.error("Error loading chat from DB:", error);
      return null;
    }

    return {
      id: data.id,
      type: data.type,
      characterId: data.character_id,
      messages: data.messages || [],
      images: data.images || {},
      context: data.context || {},
      intimacyLevel: data.intimacy_level || 0,
      messageCount: data.message_count || 0,
      lastUpdated: new Date(data.last_updated).getTime(),
      createdAt: new Date(data.created_at).getTime(),
    };
  } catch (error) {
    console.error("Error in loadChatFromDB:", error);
    return null;
  }
}

/**
 * Get all chats for the current user
 */
export async function getAllChatsFromDB(): Promise<ChatMemory[]> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return [];
    }

    const { data, error } = await supabase
      .from("chats")
      .select("*")
      .eq("user_id", user.id)
      .order("last_updated", { ascending: false });

    if (error) {
      console.error("Error loading chats from DB:", error);
      return [];
    }

    return (data || []).map((chat) => ({
      id: chat.id,
      type: chat.type,
      characterId: chat.character_id,
      messages: chat.messages || [],
      images: chat.images || {},
      context: chat.context || {},
      intimacyLevel: chat.intimacy_level || 0,
      messageCount: chat.message_count || 0,
      lastUpdated: new Date(chat.last_updated).getTime(),
      createdAt: new Date(chat.created_at).getTime(),
    }));
  } catch (error) {
    console.error("Error in getAllChatsFromDB:", error);
    return [];
  }
}

/**
 * Delete a chat from the database
 */
export async function deleteChatFromDB(chatId: string): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return false;
    }

    const { error } = await supabase
      .from("chats")
      .delete()
      .eq("id", chatId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting chat from DB:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in deleteChatFromDB:", error);
    return false;
  }
}

/**
 * Update memory context for a chat
 */
export async function updateMemoryContextInDB(
  chatId: string,
  context: MemoryContext
): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return false;
    }

    const { error } = await supabase
      .from("chats")
      .update({
        context: {
          summary: context.summary,
          keyPoints: context.keyPoints,
          preferences: context.userPreferences,
        },
        last_updated: new Date().toISOString(),
      })
      .eq("id", chatId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error updating memory context in DB:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in updateMemoryContextInDB:", error);
    return false;
  }
}

// ============================================
// PROFILE STORAGE FUNCTIONS
// ============================================

export interface UserProfile {
  display_name?: string;
  roleplay_name?: string;
  bio?: string;
  avatar_url?: string;
  sexual_preferences?: string[];
  custom_preference?: string;
  preferred_style?: 'anime' | 'realistic' | 'fantasy';
  appearance_settings?: {
    textSize?: 'sm' | 'base' | 'lg';
    reducedMotion?: boolean;
    visualNovelMode?: boolean;
    voiceAutoPlay?: boolean;
    blurNSFW?: boolean;
  };
  notification_settings?: {
    emailNotifications?: boolean;
    pushNotifications?: boolean;
    newMessageAlerts?: boolean;
    marketingEmails?: boolean;
  };
}

/**
 * Save user profile to database
 */
export async function saveProfileToDB(profile: UserProfile): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return false;
    }

    // Update user metadata
    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        display_name: profile.display_name,
        roleplay_name: profile.roleplay_name,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        sexual_preferences: profile.sexual_preferences,
        custom_preference: profile.custom_preference,
        appearance_settings: profile.appearance_settings,
        notification_settings: profile.notification_settings,
      },
    });

    if (metadataError) {
      console.error("Error updating user metadata:", metadataError);
      return false;
    }

    // Also save to profiles table if it exists
    // Note: referral_code is auto-generated by database trigger, so we don't set it here
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert({
        user_id: user.id,
        display_name: profile.display_name,
        roleplay_name: profile.roleplay_name,
        bio: profile.bio,
        avatar_url: profile.avatar_url,
        sexual_preferences: profile.sexual_preferences,
        custom_preference: profile.custom_preference,
        preferred_style: profile.preferred_style,
        appearance_settings: profile.appearance_settings,
        notification_settings: profile.notification_settings,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "user_id",
      });

    // Profile table might not exist, so we only log the error
    if (profileError) {
      console.warn("Profile table might not exist:", profileError);
    }

    return true;
  } catch (error) {
    console.error("Error in saveProfileToDB:", error);
    return false;
  }
}

/**
 * Load user profile from database
 */
export async function loadProfileFromDB(): Promise<UserProfile | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return null;
    }

    // Try to get from profiles table first
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (profileData) {
      return {
        display_name: profileData.display_name,
        roleplay_name: profileData.roleplay_name,
        bio: profileData.bio,
        avatar_url: profileData.avatar_url,
        sexual_preferences: profileData.sexual_preferences,
        custom_preference: profileData.custom_preference,
        preferred_style: profileData.preferred_style as 'anime' | 'realistic' | 'fantasy' | undefined,
        appearance_settings: profileData.appearance_settings,
        notification_settings: profileData.notification_settings,
      };
    }

    // Fallback to user metadata
    const { data: { user: userData } } = await supabase.auth.getUser();
    if (userData?.user_metadata) {
      return {
        display_name: userData.user_metadata.display_name,
        roleplay_name: userData.user_metadata.roleplay_name,
        bio: userData.user_metadata.bio,
        avatar_url: userData.user_metadata.avatar_url,
        sexual_preferences: userData.user_metadata.sexual_preferences,
        custom_preference: userData.user_metadata.custom_preference,
        appearance_settings: userData.user_metadata.appearance_settings,
        notification_settings: userData.user_metadata.notification_settings,
      };
    }

    return null;
  } catch (error) {
    console.error("Error in loadProfileFromDB:", error);
    return null;
  }
}

/**
 * Delete all user data from database (for account deletion)
 */
export async function deleteAllUserDataFromDB(): Promise<boolean> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.error("User not authenticated");
      return false;
    }

    // Delete all chats
    const { error: chatsError } = await supabase
      .from("chats")
      .delete()
      .eq("user_id", user.id);

    if (chatsError) {
      console.error("Error deleting chats:", chatsError);
    }

    // Delete profile
    const { error: profileError } = await supabase
      .from("profiles")
      .delete()
      .eq("user_id", user.id);

    if (profileError) {
      console.warn("Error deleting profile (might not exist):", profileError);
    }

    // Soft delete user account
    const { error: userError } = await supabase.auth.updateUser({
      data: {
        deleted_at: new Date().toISOString(),
      },
    });

    if (userError) {
      console.error("Error soft deleting user:", userError);
    }

    return true;
  } catch (error) {
    console.error("Error in deleteAllUserDataFromDB:", error);
    return false;
  }
}
