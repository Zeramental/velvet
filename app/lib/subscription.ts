// Subscription and tier management utility

export type SubscriptionTier = 'free' | 'gold' | 'noir';

export interface UserSubscription {
  tier: SubscriptionTier;
  imageGenerationsUsed?: number;
  imageGenerationsLimit?: number;
  galleryImagesCount?: number;
  galleryLimit?: number;
  createdAt?: number;
  expiresAt?: number;
}

// Default subscription (free tier)
export const DEFAULT_SUBSCRIPTION: UserSubscription = {
  tier: 'free',
  imageGenerationsUsed: 0,
  imageGenerationsLimit: 0, // 0 = view only
  galleryImagesCount: 0,
  galleryLimit: 0, // 0 = no access
};

// Tier limits
export const TIER_LIMITS: Record<SubscriptionTier, {
  imageGenerations: number; // 0 = view only, -1 = unlimited
  galleryLimit: number; // 0 = no access, -1 = unlimited
  hasUnlimitedMemory: boolean;
  hasRizzCoachSpicy: boolean;
  hasVoiceNotes: boolean;
  hasScenarioDice: boolean;
  hasVisualDNA: boolean;
  hasNightlyAccess: boolean;
}> = {
  free: {
    imageGenerations: 0, // View only
    galleryLimit: 0, // No access
    hasUnlimitedMemory: false,
    hasRizzCoachSpicy: false,
    hasVoiceNotes: false,
    hasScenarioDice: false,
    hasVisualDNA: false,
    hasNightlyAccess: false,
  },
  gold: {
    imageGenerations: 50, // 50 per month
    galleryLimit: 20, // 20 images
    hasUnlimitedMemory: true,
    hasRizzCoachSpicy: true,
    hasVoiceNotes: false,
    hasScenarioDice: false,
    hasVisualDNA: false,
    hasNightlyAccess: false,
  },
  noir: {
    imageGenerations: -1, // Unlimited
    galleryLimit: -1, // Unlimited
    hasUnlimitedMemory: true,
    hasRizzCoachSpicy: true,
    hasVoiceNotes: true,
    hasScenarioDice: true,
    hasVisualDNA: true,
    hasNightlyAccess: true,
  },
};

// Get user subscription from localStorage
export function getUserSubscription(): UserSubscription {
  if (typeof window === 'undefined') return DEFAULT_SUBSCRIPTION;
  
  try {
    const stored = localStorage.getItem('user-subscription');
    if (stored) {
      return JSON.parse(stored) as UserSubscription;
    }
  } catch (error) {
    console.error('Error loading subscription:', error);
  }
  
  return DEFAULT_SUBSCRIPTION;
}

// Save user subscription to localStorage
export function saveUserSubscription(subscription: UserSubscription): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem('user-subscription', JSON.stringify(subscription));
  } catch (error) {
    console.error('Error saving subscription:', error);
  }
}

// Check if user has access to a feature
export function hasFeatureAccess(tier: SubscriptionTier, feature: keyof typeof TIER_LIMITS.free): boolean {
  return TIER_LIMITS[tier][feature] === true || TIER_LIMITS[tier][feature] === -1 || TIER_LIMITS[tier][feature] > 0;
}

// Check if user can generate images
export function canGenerateImage(subscription: UserSubscription): boolean {
  const limit = TIER_LIMITS[subscription.tier].imageGenerations;
  if (limit === 0) return false; // View only
  if (limit === -1) return true; // Unlimited
  return (subscription.imageGenerationsUsed || 0) < limit;
}

// Check if user can access gallery
export function canAccessGallery(subscription: UserSubscription): boolean {
  return TIER_LIMITS[subscription.tier].galleryLimit > 0;
}

// Check if user can save to gallery
export function canSaveToGallery(subscription: UserSubscription): boolean {
  const limit = TIER_LIMITS[subscription.tier].galleryLimit;
  if (limit === 0) return false; // No access
  if (limit === -1) return true; // Unlimited
  return (subscription.galleryImagesCount || 0) < limit;
}

// Increment image generation count
export function incrementImageGeneration(subscription: UserSubscription): UserSubscription {
  if (subscription.tier === 'free') return subscription;
  
  return {
    ...subscription,
    imageGenerationsUsed: (subscription.imageGenerationsUsed || 0) + 1,
  };
}

// Add image to gallery
export function addToGallery(subscription: UserSubscription): UserSubscription {
  if (!canSaveToGallery(subscription)) return subscription;
  
  return {
    ...subscription,
    galleryImagesCount: (subscription.galleryImagesCount || 0) + 1,
  };
}
