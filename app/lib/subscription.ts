// Subscription and tier management — SERVER-SIDE via Supabase
// localStorage is ONLY used as a cache, never as source of truth

export type SubscriptionTier = 'free' | 'gold' | 'noir';

export interface UserSubscription {
  tier: SubscriptionTier;
  expiresAt?: string;
  imageGenerationsUsed: number;
  imageGenerationsResetAt?: string;
  gemBalance: number;
  dailyLoginStreak: number;
  lastLoginDate?: string;
  totalMessagesSent: number;
}

// Tier feature definitions
export const TIER_FEATURES: Record<SubscriptionTier, {
  name: string;
  price: number; // monthly USD
  imageGenerationsPerMonth: number; // -1 = unlimited, 0 = none
  memoryMessages: number; // -1 = unlimited
  hasSpicyMode: boolean;
  hasVoiceNotes: boolean;
  hasScenarioDice: boolean;
  hasVisualDNA: boolean;
  hasNightlyAccess: boolean;
  hasGallery: boolean;
  galleryLimit: number; // -1 = unlimited
}> = {
  free: {
    name: 'Free',
    price: 0,
    imageGenerationsPerMonth: 0,
    memoryMessages: 20,
    hasSpicyMode: false,
    hasVoiceNotes: false,
    hasScenarioDice: false,
    hasVisualDNA: false,
    hasNightlyAccess: false,
    hasGallery: false,
    galleryLimit: 0,
  },
  gold: {
    name: 'Velvet Gold',
    price: 19.99,
    imageGenerationsPerMonth: 50,
    memoryMessages: -1,
    hasSpicyMode: true,
    hasVoiceNotes: false,
    hasScenarioDice: false,
    hasVisualDNA: false,
    hasNightlyAccess: false,
    hasGallery: true,
    galleryLimit: 20,
  },
  noir: {
    name: 'Velvet Noir',
    price: 39.99,
    imageGenerationsPerMonth: -1,
    memoryMessages: -1,
    hasSpicyMode: true,
    hasVoiceNotes: true,
    hasScenarioDice: true,
    hasVisualDNA: true,
    hasNightlyAccess: true,
    hasGallery: true,
    galleryLimit: -1,
  },
};

// DEPRECATED — kept for backward compat during migration
// Use getSubscriptionFromServer() instead
export const TIER_LIMITS = {
  free: { imageGenerations: 0, galleryLimit: 0, hasUnlimitedMemory: false, hasRizzCoachSpicy: false, hasVoiceNotes: false, hasScenarioDice: false, hasVisualDNA: false, hasNightlyAccess: false },
  gold: { imageGenerations: 50, galleryLimit: 20, hasUnlimitedMemory: true, hasRizzCoachSpicy: true, hasVoiceNotes: false, hasScenarioDice: false, hasVisualDNA: false, hasNightlyAccess: false },
  noir: { imageGenerations: -1, galleryLimit: -1, hasUnlimitedMemory: true, hasRizzCoachSpicy: true, hasVoiceNotes: true, hasScenarioDice: true, hasVisualDNA: true, hasNightlyAccess: true },
};

const DEFAULT_SUBSCRIPTION: UserSubscription = {
  tier: 'free',
  imageGenerationsUsed: 0,
  gemBalance: 0,
  dailyLoginStreak: 0,
  totalMessagesSent: 0,
};

// Cache key
const CACHE_KEY = 'velvet-sub-cache';
const CACHE_TTL = 60_000; // 1 minute

interface CachedSub {
  data: UserSubscription;
  ts: number;
}

function getCached(): UserSubscription | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached: CachedSub = JSON.parse(raw);
    if (Date.now() - cached.ts > CACHE_TTL) return null;
    return cached.data;
  } catch { return null; }
}

function setCache(data: UserSubscription) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }));
  } catch {}
}

// Fetch subscription from Supabase (source of truth)
export async function getSubscriptionFromServer(): Promise<UserSubscription> {
  try {
    const { createClient } = await import('@/utils/supabase/client');
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return DEFAULT_SUBSCRIPTION;

    // Call the DB function to get effective tier (handles expiry auto-downgrade)
    const { data: tierData } = await supabase.rpc('get_effective_tier', { p_user_id: user.id });
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_expires_at, image_generations_used, image_generations_reset_at, gem_balance, daily_login_streak, last_login_date, total_messages_sent')
      .eq('user_id', user.id)
      .single();

    if (!profile) return DEFAULT_SUBSCRIPTION;

    const effectiveTier = (tierData as string) || profile.subscription_tier || 'free';

    const sub: UserSubscription = {
      tier: effectiveTier as SubscriptionTier,
      expiresAt: profile.subscription_expires_at,
      imageGenerationsUsed: profile.image_generations_used || 0,
      imageGenerationsResetAt: profile.image_generations_reset_at,
      gemBalance: profile.gem_balance || 0,
      dailyLoginStreak: profile.daily_login_streak || 0,
      lastLoginDate: profile.last_login_date,
      totalMessagesSent: profile.total_messages_sent || 0,
    };

    setCache(sub);
    return sub;
  } catch (err) {
    console.error('Error fetching subscription:', err);
    return getCached() || DEFAULT_SUBSCRIPTION;
  }
}

// Synchronous getter (cache only) — for components that need immediate render
export function getUserSubscription(): UserSubscription {
  const cached = getCached();
  if (cached) return cached;
  
  // Migrate old localStorage subscription if present
  if (typeof window !== 'undefined') {
    try {
      const old = localStorage.getItem('user-subscription');
      if (old) {
        const parsed = JSON.parse(old);
        const migrated: UserSubscription = {
          tier: parsed.tier || 'free',
          imageGenerationsUsed: parsed.imageGenerationsUsed || 0,
          gemBalance: 0,
          dailyLoginStreak: 0,
          totalMessagesSent: 0,
        };
        setCache(migrated);
        localStorage.removeItem('user-subscription'); // Clean up old key
        return migrated;
      }
    } catch {}
  }
  
  return DEFAULT_SUBSCRIPTION;
}

// DEPRECATED — use server-side upgrade via API
export function saveUserSubscription(subscription: any): void {
  console.warn('saveUserSubscription is deprecated. Use /api/subscription/upgrade instead.');
  if (typeof window === 'undefined') return;
  // Still cache locally for immediate UI update
  const sub: UserSubscription = {
    tier: subscription.tier || 'free',
    imageGenerationsUsed: subscription.imageGenerationsUsed || 0,
    gemBalance: 0,
    dailyLoginStreak: 0,
    totalMessagesSent: 0,
  };
  setCache(sub);
}

// Feature access checks
export function canGenerateImage(sub: UserSubscription): boolean {
  const limit = TIER_FEATURES[sub.tier].imageGenerationsPerMonth;
  if (limit === 0) return false;
  if (limit === -1) return true;
  return sub.imageGenerationsUsed < limit;
}

export function canAccessGallery(sub: UserSubscription): boolean {
  return TIER_FEATURES[sub.tier].hasGallery;
}

export function canSaveToGallery(sub: UserSubscription): boolean {
  const limit = TIER_FEATURES[sub.tier].galleryLimit;
  if (limit === 0) return false;
  if (limit === -1) return true;
  return true; // TODO: track gallery count server-side
}

export function hasFeatureAccess(tier: SubscriptionTier, feature: string): boolean {
  const features = TIER_FEATURES[tier];
  if (feature === 'hasRizzCoachSpicy') return features.hasSpicyMode;
  return (features as any)[feature] === true || (features as any)[feature] === -1 || (features as any)[feature] > 0;
}

export function incrementImageGeneration(sub: UserSubscription): UserSubscription {
  return { ...sub, imageGenerationsUsed: sub.imageGenerationsUsed + 1 };
}

export function addToGallery(sub: UserSubscription): UserSubscription {
  return sub; // Gallery tracking moved server-side
}
