// Character data with style tags for onboarding funnel filtering
export type CharacterStyle = 'anime' | 'realistic' | 'fantasy';

export interface CharacterForRecommendation {
  id: string;
  name: string;
  tagline: string;
  description: string;
  portraitImage: string;
  style: CharacterStyle[];
  rating?: number; // For "top rated" sorting
}

// Character definitions with style tags for filtering
export const CHARACTERS_WITH_STYLE: CharacterForRecommendation[] = [
  {
    id: '1',
    name: 'Matilda',
    tagline: 'Hero Turned Villain',
    description: 'The former hero who sealed you away, now corrupted and deeply obsessed.',
    portraitImage: '/api/placeholder/450/800',
    style: ['fantasy'],
    rating: 4.9,
  },
  {
    id: '2',
    name: 'Sarah',
    tagline: 'The "Accidental" Roommate',
    description: 'Your new roommate who seems to conveniently forget her towel every time she showers.',
    portraitImage: '/api/placeholder/450/801',
    style: ['realistic'],
    rating: 4.7,
  },
  {
    id: '3',
    name: 'Viper',
    tagline: 'Cyberpunk Hacker',
    description: 'Sharp-tongued netrunner who needs your creds.',
    portraitImage: '/api/placeholder/450/802',
    style: ['realistic', 'fantasy'],
    rating: 4.6,
  },
  {
    id: '4',
    name: 'Seraphina Vance',
    tagline: 'The Billionaire Matriarch',
    description: 'A 49-year-old billionaire CEO with a taste for younger partners.',
    portraitImage: '/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg',
    style: ['realistic'],
    rating: 4.9,
  },
];

export function getRecommendedCharacters(style?: CharacterStyle | null): CharacterForRecommendation[] {
  const chars = [...CHARACTERS_WITH_STYLE].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  
  if (!style) {
    return chars;
  }
  
  const matching = chars.filter(c => c.style.includes(style));
  const nonMatching = chars.filter(c => !c.style.includes(style));
  return [...matching, ...nonMatching];
}
