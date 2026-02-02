'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export interface UpdateProfileData {
  display_name?: string;
  roleplay_name?: string;
  bio?: string;
  avatar_url?: string;
}

/**
 * Server action to update user profile
 * This can be called from the Settings page form
 */
export async function updateUserProfile(formData: FormData) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return {
        success: false,
        error: 'User not authenticated',
      };
    }

    // Extract form data
    const displayName = formData.get('display_name') as string | null;
    const roleplayName = formData.get('roleplay_name') as string | null;
    const bio = formData.get('bio') as string | null;
    const avatarUrl = formData.get('avatar_url') as string | null;

    // Build update object (only include fields that are provided)
    const updateData: UpdateProfileData = {};
    if (displayName !== null) updateData.display_name = displayName;
    if (roleplayName !== null) updateData.roleplay_name = roleplayName;
    if (bio !== null) updateData.bio = bio;
    if (avatarUrl !== null) updateData.avatar_url = avatarUrl;

    // Update user metadata
    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        display_name: updateData.display_name,
        roleplay_name: updateData.roleplay_name,
        bio: updateData.bio,
        avatar_url: updateData.avatar_url,
      },
    });

    if (metadataError) {
      console.error('Error updating user metadata:', metadataError);
      return {
        success: false,
        error: metadataError.message,
      };
    }

    // Also update profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        user_id: user.id,
        display_name: updateData.display_name,
        roleplay_name: updateData.roleplay_name,
        bio: updateData.bio,
        avatar_url: updateData.avatar_url,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });

    // Profile table might not exist, so we only log the error
    if (profileError) {
      console.warn('Profile table might not exist or error updating:', profileError);
    }

    // Revalidate the settings page to show updated data
    revalidatePath('/settings/profile');

    return {
      success: true,
      message: 'Profile updated successfully',
    };
  } catch (error: any) {
    console.error('Error in updateUserProfile:', error);
    return {
      success: false,
      error: error.message || 'Failed to update profile',
    };
  }
}

/**
 * Alternative function that accepts an object instead of FormData
 * This is more convenient for client-side calls
 */
export async function updateUserProfileFromObject(data: UpdateProfileData) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return {
        success: false,
        error: 'User not authenticated',
      };
    }

    // Update user metadata
    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        display_name: data.display_name,
        roleplay_name: data.roleplay_name,
        bio: data.bio,
        avatar_url: data.avatar_url,
      },
    });

    if (metadataError) {
      console.error('Error updating user metadata:', metadataError);
      return {
        success: false,
        error: metadataError.message,
      };
    }

    // Also update profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        user_id: user.id,
        display_name: data.display_name,
        roleplay_name: data.roleplay_name,
        bio: data.bio,
        avatar_url: data.avatar_url,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });

    // Profile table might not exist, so we only log the error
    if (profileError) {
      console.warn('Profile table might not exist or error updating:', profileError);
    }

    // Revalidate the settings page to show updated data
    revalidatePath('/settings/profile');

    return {
      success: true,
      message: 'Profile updated successfully',
    };
  } catch (error: any) {
    console.error('Error in updateUserProfileFromObject:', error);
    return {
      success: false,
      error: error.message || 'Failed to update profile',
    };
  }
}
