// Client-side character data loader
// This imports the JSON statically for use in client components

import charactersJson from '@/app/data/characters.json';

export type CharacterStyle = 'anime' | 'realistic' | 'fantasy';

export type CharacterAppearance = {
  hair: string;
  eyes: string;
  tattoos: string;
  style: string;
  vibe: string;
};

export type CharacterProfile = {
  age?: string;
  body?: string;
  ethnicity?: string;
  occupation?: string;
  relationship?: string;
  hobbies?: string;
  personality?: string;
  language?: string;
};

export type Character = {
  id: string;
  name: string;
  role: string;
  tagline: string;
  traits: string | string[];
  voice?: string;
  voiceId?: string;
  tags?: string[];
  style?: string[];
  portraitImage: string;
  gallery?: string[];
  lora?: string | null;
  trigger?: string | null;
  appearance?: CharacterAppearance;
  profile?: CharacterProfile;
  context: string;
  description: string;
  greeting: string;
  stats?: { messages: string; followers: string };
  rating?: number;
};

// All characters from the single source JSON
export const ALL_CHARACTERS: Character[] = charactersJson as Character[];

// Get character by ID
export function getCharacterById(id: string): Character | null {
  return ALL_CHARACTERS.find(c => c.id === id || c.id === String(id)) || null;
}

// Get characters filtered by style
export function getCharactersByStyle(style?: CharacterStyle | null): Character[] {
  const sorted = [...ALL_CHARACTERS].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  if (!style) return sorted;
  return sorted.filter(c => c.style?.includes(style));
}

// Get characters as a record (for backward compat with chat page)
export function getCharactersAsRecord(): Record<string, {
  id: string;
  name: string;
  tagline: string;
  avatar: string;
  stats: { followers: string; chats: string };
  description: string;
  lore: string;
  messages: Array<{ id: number; sender: string; text: string; type: "narrative" }>;
  gallery?: string[];
  profile?: CharacterProfile;
}> {
  const record: Record<string, any> = {};
  ALL_CHARACTERS.forEach(c => {
    record[c.id] = {
      id: c.id,
      name: c.name,
      tagline: c.tagline,
      avatar: c.portraitImage,
      stats: { followers: c.stats?.followers || '0', chats: c.stats?.messages || '0' },
      description: c.description,
      lore: c.context,
      messages: [{
        id: 1,
        sender: c.name,
        text: c.greeting,
        type: "narrative" as const,
      }],
      gallery: c.gallery || [],
      profile: c.profile,
    };
  });
  return record;
}

// Search characters by name or tagline
export function searchCharacters(query: string): Character[] {
  if (!query.trim()) return ALL_CHARACTERS;
  const q = query.toLowerCase();
  return ALL_CHARACTERS.filter(c => 
    c.name.toLowerCase().includes(q) ||
    c.tagline.toLowerCase().includes(q) ||
    c.role.toLowerCase().includes(q) ||
    (Array.isArray(c.traits) ? c.traits.some(t => t.toLowerCase().includes(q)) : c.traits.toLowerCase().includes(q)) ||
    c.tags?.some(t => t.toLowerCase().includes(q))
  );
}

// Filter characters by tags
export function filterCharactersByTags(tags: Set<string>): Character[] {
  if (tags.size === 0) return ALL_CHARACTERS;
  return ALL_CHARACTERS.filter(c => 
    c.tags?.some(t => tags.has(t))
  );
}
