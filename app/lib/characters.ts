// Character data with style tags for onboarding funnel filtering
// NOW READS FROM SINGLE SOURCE: characters.json via character-data.ts

import { ALL_CHARACTERS, type CharacterStyle } from './character-data';

export type { CharacterStyle };

export interface CharacterForRecommendation {
  id: string;
  name: string;
  tagline: string;
  description: string;
  portraitImage: string;
  style: CharacterStyle[];
  rating?: number;
}

// Build from single source
export const CHARACTERS_WITH_STYLE: CharacterForRecommendation[] = ALL_CHARACTERS.map(c => ({
  id: c.id,
  name: c.name,
  tagline: c.tagline,
  description: c.description,
  portraitImage: c.portraitImage,
  style: (c.style || ['realistic']) as CharacterStyle[],
  rating: c.rating,
}));

export function getRecommendedCharacters(style?: CharacterStyle | null): CharacterForRecommendation[] {
  const chars = [...CHARACTERS_WITH_STYLE].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  if (!style) return chars;
  const matching = chars.filter(c => c.style.includes(style));
  const nonMatching = chars.filter(c => !c.style.includes(style));
  return [...matching, ...nonMatching];
}
