export type TagCategory = 'Power' | 'Roleplay' | 'Sensory' | 'Emotional' | 'Identity';

export interface KinkTag {
  id: string;
  label: string;
  category: TagCategory;
}

export const KINK_TAGS: KinkTag[] = [
  // --- POWER DYNAMICS ---
  { id: 'dom', label: 'Dom/Domme', category: 'Power' },
  { id: 'sub', label: 'Sub/Bottom', category: 'Power' },
  { id: 'switch', label: 'Switch', category: 'Power' },
  { id: 'service-top', label: 'Service Top', category: 'Power' },
  { id: 'power-bottom', label: 'Power Bottom', category: 'Power' },
  { id: 'gentle-dom', label: 'Gentle Dom', category: 'Power' },
  { id: 'brat-tamer', label: 'Brat Tamer', category: 'Power' },
  { id: 'strict', label: 'Strict/Stern', category: 'Power' },
  { id: 'degradation', label: 'Degradation', category: 'Power' },
  { id: 'praise', label: 'Praise Kink', category: 'Power' },

  // --- ROLEPLAY & IDENTITY ---
  { id: 'puppy', label: 'Puppy Play', category: 'Roleplay' },
  { id: 'master-mistress', label: 'Master/Mistress', category: 'Roleplay' },
  { id: 'teacher-student', label: 'Teacher/Student', category: 'Roleplay' },
  { id: 'boss-secretary', label: 'Boss/Secretary', category: 'Roleplay' },
  { id: 'deity', label: 'Deity/Worshipper', category: 'Roleplay' },
  { id: 'captor', label: 'Captor/Captive', category: 'Roleplay' },
  { id: 'monster', label: 'Monster/Creature', category: 'Identity' },
  { id: 'sugar', label: 'Sugar Daddy/Mommy', category: 'Roleplay' },
  { id: 'breeding', label: 'Breeding', category: 'Identity' },

  // --- SENSORY & PHYSICAL ---
  { id: 'impact', label: 'Impact Play', category: 'Sensory' },
  { id: 'sensory-dep', label: 'Sensory Deprivation', category: 'Sensory' },
  { id: 'shibari', label: 'Bondage/Shibari', category: 'Sensory' },
  { id: 'edging', label: 'Edging/Denial', category: 'Sensory' },
  { id: 'pain-slut', label: 'Pain Slut', category: 'Sensory' },
  { id: 'temperature', label: 'Temperature Play', category: 'Sensory' },

  // --- EMOTIONAL & CONNECTION ---
  { id: 'aftercare', label: 'Aftercare', category: 'Emotional' },
  { id: 'free-use', label: 'Free Use', category: 'Emotional' },
  { id: 'owner-pet', label: 'Owner/Pet', category: 'Emotional' },
  { id: 'primal', label: 'Primal Play', category: 'Emotional' },
  { id: 'voyeur', label: 'Voyeurism', category: 'Sensory' },
  { id: 'sadist', label: 'Sadist', category: 'Emotional' },
  { id: 'masochist', label: 'Masochist', category: 'Emotional' },
];

// Helper function to get tag by ID
export function getTagById(id: string): KinkTag | undefined {
  return KINK_TAGS.find(tag => tag.id === id);
}

// Helper function to get tags by category
export function getTagsByCategory(category: TagCategory): KinkTag[] {
  return KINK_TAGS.filter(tag => tag.category === category);
}

// Helper function to get all categories
export function getAllCategories(): TagCategory[] {
  return ['Power', 'Roleplay', 'Sensory', 'Emotional', 'Identity'];
}
