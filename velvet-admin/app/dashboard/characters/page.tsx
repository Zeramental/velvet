"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createAdminClient } from "@/utils/supabase/admin";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";

type Character = {
  id: string;
  name: string;
  role?: string;
  tagline?: string;
  description?: string;
  context?: string;
  traits?: string | string[];
  tags?: string[];
  voice?: string;
  appearance?: any;
  profile?: any;
  gallery?: string[];
  lora?: string;
  trigger?: string;
  visibility?: string;
  trending_score?: number;
};

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/admin/characters');
      
      if (response.ok) {
        const data = await response.json();
        setCharacters(data || []);
      } else {
        console.error('Failed to load characters');
      }
    } catch (error) {
      console.error("Error loading characters:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this character?")) return;
    
    try {
      const response = await fetch(`/api/admin/characters?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadCharacters();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete character');
      }
    } catch (error) {
      console.error('Error deleting character:', error);
      alert('Failed to delete character');
    }
  };

  return (
    <div className="flex-1">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-slate-400 hover:text-white">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Character Manager</h1>
            </div>
            <Link
              href="/dashboard/characters/new"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <Plus className="h-4 w-4" />
              New Character
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Loading characters...</p>
          </div>
        ) : characters.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">No characters found</p>
            <Link
              href="/dashboard/characters/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <Plus className="h-4 w-4" />
              Create First Character
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters.map((character) => (
              <div
                key={character.id}
                className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-blue-600/50 transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">{character.name}</h3>
                    {character.role && (
                      <p className="text-sm text-slate-400">{character.role}</p>
                    )}
                    {character.tags && character.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {character.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-blue-600/20 px-2 py-0.5 text-xs text-blue-300 border border-blue-500/30"
                          >
                            {tag}
                          </span>
                        ))}
                        {character.tags.length > 3 && (
                          <span className="text-xs text-slate-500">+{character.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                
                {character.description && (
                  <p className="text-sm text-slate-300 mb-4 line-clamp-3">
                    {character.description}
                  </p>
                )}
                
                <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
                  <span>ID: {character.id}</span>
                  {character.visibility && (
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                      {character.visibility}
                    </span>
                  )}
                  {character.trending_score && character.trending_score > 0 && (
                    <span className="px-2 py-0.5 rounded bg-yellow-600/20 text-yellow-400 border border-yellow-500/30">
                      Trending: {character.trending_score}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/characters/new?id=${character.id}`}
                    className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm font-medium transition text-center"
                  >
                    <Edit className="h-4 w-4 inline mr-1" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(character.id)}
                    className="px-3 py-2 bg-red-950/50 hover:bg-red-900/50 text-red-400 rounded-lg text-sm font-medium transition border border-red-900/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
