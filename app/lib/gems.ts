// Gem economy utility functions
import { createClient } from "@/utils/supabase/server";

export interface GemBalance {
  gem_balance: number;
}

export interface GemTransaction {
  id: string;
  user_id: string;
  amount: number;
  type: 'purchase' | 'usage' | 'reward' | 'refund';
  provider_id?: string;
  description?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

/**
 * Get user's current gem balance
 */
export async function getGemBalance(userId: string): Promise<number | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('gem_balance')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      console.error('Error fetching gem balance:', error);
      return null;
    }

    return data.gem_balance ?? 0;
  } catch (error) {
    console.error('Error in getGemBalance:', error);
    return null;
  }
}

/**
 * Check if user has sufficient gems
 */
export async function hasSufficientGems(userId: string, requiredGems: number): Promise<boolean> {
  const balance = await getGemBalance(userId);
  if (balance === null) return false;
  return balance >= requiredGems;
}

/**
 * Deduct gems for usage (chat message or image generation)
 * Uses the database function for atomic operation
 */
export async function deductGems(
  userId: string,
  amount: number,
  type: 'usage' = 'usage',
  description?: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number | null; error?: string }> {
  try {
    const supabase = await createClient();
    
    // Call the database function to deduct gems atomically
    const { data, error } = await supabase.rpc('deduct_gems', {
      p_user_id: userId,
      p_amount: amount,
      p_type: type,
      p_description: description || null,
      p_metadata: metadata || {}
    });

    if (error) {
      console.error('Error deducting gems:', error);
      // Check if it's an insufficient balance error
      if (error.message?.includes('insufficient') || error.message?.includes('balance')) {
        return { success: false, newBalance: null, error: 'INSUFFICIENT_GEMS' };
      }
      return { success: false, newBalance: null, error: error.message };
    }

    // Get updated balance
    const newBalance = await getGemBalance(userId);
    return { success: true, newBalance };
  } catch (error: any) {
    console.error('Error in deductGems:', error);
    return { success: false, newBalance: null, error: error.message };
  }
}

/**
 * Add gems (for purchases, rewards, refunds)
 * Uses the database function for atomic operation
 */
export async function addGems(
  userId: string,
  amount: number,
  type: 'purchase' | 'reward' | 'refund' = 'purchase',
  providerId?: string,
  description?: string,
  metadata?: Record<string, any>
): Promise<{ success: boolean; newBalance: number | null; error?: string }> {
  try {
    const supabase = await createClient();
    
    // Call the database function to add gems atomically
    const { data, error } = await supabase.rpc('add_gems', {
      p_user_id: userId,
      p_amount: amount,
      p_type: type,
      p_provider_id: providerId || null,
      p_description: description || null,
      p_metadata: metadata || {}
    });

    if (error) {
      console.error('Error adding gems:', error);
      return { success: false, newBalance: null, error: error.message };
    }

    // Get updated balance
    const newBalance = await getGemBalance(userId);
    return { success: true, newBalance };
  } catch (error: any) {
    console.error('Error in addGems:', error);
    return { success: false, newBalance: null, error: error.message };
  }
}

/**
 * Get user's transaction history
 */
export async function getGemTransactions(
  userId: string,
  limit: number = 50
): Promise<GemTransaction[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('gem_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error in getGemTransactions:', error);
    return [];
  }
}
