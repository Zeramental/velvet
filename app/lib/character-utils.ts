// Single source of truth for character data
// ALL pages should import from here, never hardcode character data

import fs from 'fs';
import path from 'path';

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

// Server-side: load from JSON file
export function loadCharactersServer(): Character[] {
  try {
    const filePath = path.join(process.cwd(), 'app/data/characters.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Error loading characters:', error);
    return [];
  }
}

// Server-side: get by ID
export function getCharacterByIdServer(id: string): Character | null {
  const chars = loadCharactersServer();
  return chars.find(c => c.id === id || c.id === String(id)) || null;
}

// Server-side: get as record (for backward compat)
export function getCharactersRecord(): Record<string, Character> {
  const chars = loadCharactersServer();
  const record: Record<string, Character> = {};
  chars.forEach(c => { record[c.id] = c; });
  return record;
}
