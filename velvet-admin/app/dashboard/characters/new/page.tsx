"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, X } from "lucide-react";
import { Select } from "@/app/components/select";
import { KINK_TAGS, HAIR_OPTIONS, EYES_OPTIONS, BODY_OPTIONS, ETHNICITY_OPTIONS, OCCUPATION_OPTIONS, RELATIONSHIP_OPTIONS } from "@/app/lib/constants";

type CharacterAppearance = {
  hair: string;
  eyes: string;
  tattoos: string;
  style: string;
  vibe: string;
};

type CharacterProfile = {
  age?: string;
  body?: string;
  ethnicity?: string;
  occupation?: string;
  relationship?: string;
  hobbies?: string;
  personality?: string;
  language?: string;
};

type Character = {
  id: string;
  name: string;
  role: string;
  traits: string | string[];
  tags: string[];
  context: string;
  description: string;
  voice?: string;
  appearance?: CharacterAppearance;
  gallery?: string[];
  profile?: CharacterProfile;
  lora?: string;
  trigger?: string;
  visibility?: "public" | "hidden" | "early_access";
  trending_score?: number;
};

export default function NewCharacterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('id');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCharacter, setIsLoadingCharacter] = useState(!!editId);
  const [formData, setFormData] = useState<Character>({
    id: "",
    name: "",
    role: "",
    traits: "",
    tags: [],
    context: "",
    description: "",
    voice: "",
    appearance: {
      hair: "",
      eyes: "",
      tattoos: "",
      style: "",
      vibe: "",
    },
    gallery: [],
    profile: {
      age: "",
      body: "",
      ethnicity: "",
      occupation: "",
      relationship: "",
      hobbies: "",
      personality: "",
      language: "",
    },
    lora: "",
    trigger: "",
    visibility: "public",
    trending_score: 0,
  });

  useEffect(() => {
    if (editId) {
      loadCharacter(editId);
    }
  }, [editId]);

  const loadCharacter = async (id: string) => {
    try {
      setIsLoadingCharacter(true);
      const response = await fetch('/api/admin/characters');
      
      if (response.ok) {
        const characters = await response.json();
        const character = characters.find((c: Character) => c.id === id);
        
        if (character) {
          setFormData({
            ...character,
            visibility: character.visibility || 'public',
            trending_score: character.trending_score || 0,
            appearance: character.appearance || {
              hair: "",
              eyes: "",
              tattoos: "",
              style: "",
              vibe: "",
            },
            profile: character.profile || {
              age: "",
              body: "",
              ethnicity: "",
              occupation: "",
              relationship: "",
              hobbies: "",
              personality: "",
              language: "",
            },
            tags: character.tags || [],
            gallery: character.gallery || [],
          });
        }
      }
    } catch (error) {
      console.error('Error loading character:', error);
    } finally {
      setIsLoadingCharacter(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof Character] as any),
          [child]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleTraitsChange = (value: string) => {
    if (value.includes(',')) {
      setFormData(prev => ({
        ...prev,
        traits: value.split(',').map(t => t.trim()).filter(t => t),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        traits: value,
      }));
    }
  };

  const handleTagToggle = (tagId: string) => {
    setFormData(prev => {
      const currentTags = prev.tags || [];
      const newTags = currentTags.includes(tagId)
        ? currentTags.filter(t => t !== tagId)
        : [...currentTags, tagId];
      return { ...prev, tags: newTags };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id || !formData.name || !formData.role || !formData.context || !formData.description) {
      alert('Please fill in all required fields (ID, Name, Role, Context, Description)');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create character");
      }

      router.push("/dashboard/characters");
    } catch (error: any) {
      console.error("Error creating character:", error);
      alert(error.message || "Failed to create character");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/characters" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-white">
              {editId ? 'Edit Character' : 'Create Character'}
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-6xl mx-auto">
          {isLoadingCharacter ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-slate-400">Loading character...</p>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Basic Information</h2>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.id}
                    onChange={(e) => handleInputChange('id', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 4, matilda"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Character name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => handleInputChange('role', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., The Billionaire Matriarch"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Traits *
                  </label>
                  <textarea
                    value={Array.isArray(formData.traits) ? formData.traits.join(', ') : formData.traits}
                    onChange={(e) => handleTraitsChange(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Comma-separated or single string"
                    rows={3}
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Can be a string or comma-separated list
                  </p>
                </div>
              </div>

              {/* Tags */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Tags * (Multi-select)
                </label>
                <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-slate-700 bg-slate-800 p-3">
                  {KINK_TAGS.map((tag) => (
                    <label
                      key={tag.id}
                      className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 transition hover:bg-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={formData.tags.includes(tag.id)}
                        onChange={() => handleTagToggle(tag.id)}
                        className="h-4 w-4 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-slate-300">{tag.label}</span>
                      <span className="ml-auto text-xs text-slate-500">({tag.category})</span>
                    </label>
                  ))}
                </div>
                {formData.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {formData.tags.map((tagId) => {
                      const tag = KINK_TAGS.find(t => t.id === tagId);
                      return tag ? (
                        <span
                          key={tagId}
                          className="rounded-full bg-blue-600/20 px-2 py-0.5 text-xs text-blue-300 border border-blue-500/30"
                        >
                          {tag.label}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Context & Description */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Context & Description</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Context *
                  </label>
                  <textarea
                    required
                    value={formData.context}
                    onChange={(e) => handleInputChange('context', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Character context and situation"
                    rows={5}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Character description"
                    rows={5}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Voice (Optional)
                  </label>
                  <textarea
                    value={formData.voice || ''}
                    onChange={(e) => handleInputChange('voice', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Voice & communication style"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            {/* Appearance */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Appearance</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Hair
                  </label>
                  <Select
                    value={formData.appearance?.hair || ''}
                    onChange={(value) => handleInputChange('appearance.hair', value)}
                    options={HAIR_OPTIONS}
                    placeholder="Select hair style..."
                  />
                  {formData.appearance?.hair && formData.appearance.hair !== '' && !HAIR_OPTIONS.includes(formData.appearance.hair as any) && (
                    <textarea
                      value={formData.appearance?.hair || ''}
                      onChange={(e) => handleInputChange('appearance.hair', e.target.value)}
                      className="mt-2 w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                      placeholder="Add additional hair details..."
                      rows={2}
                    />
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Eyes
                  </label>
                  <Select
                    value={formData.appearance?.eyes || ''}
                    onChange={(value) => handleInputChange('appearance.eyes', value)}
                    options={EYES_OPTIONS}
                    placeholder="Select eye color/type..."
                  />
                  {formData.appearance?.eyes && formData.appearance.eyes !== '' && !EYES_OPTIONS.includes(formData.appearance.eyes as any) && (
                    <textarea
                      value={formData.appearance?.eyes || ''}
                      onChange={(e) => handleInputChange('appearance.eyes', e.target.value)}
                      className="mt-2 w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                      placeholder="Additional eye details..."
                      rows={2}
                    />
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Tattoos
                  </label>
                  <textarea
                    value={formData.appearance?.tattoos || ''}
                    onChange={(e) => handleInputChange('appearance.tattoos', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                    rows={2}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Style
                  </label>
                  <textarea
                    value={formData.appearance?.style || ''}
                    onChange={(e) => handleInputChange('appearance.style', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Vibe
                  </label>
                  <textarea
                    value={formData.appearance?.vibe || ''}
                    onChange={(e) => handleInputChange('appearance.vibe', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                    rows={2}
                  />
                </div>
              </div>
            </div>

            {/* Profile */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Profile</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Age
                  </label>
                  <input
                    type="text"
                    value={formData.profile?.age || ''}
                    onChange={(e) => handleInputChange('profile.age', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Body
                  </label>
                  <Select
                    value={formData.profile?.body || ''}
                    onChange={(value) => handleInputChange('profile.body', value)}
                    options={BODY_OPTIONS}
                    placeholder="Select body type..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Ethnicity
                  </label>
                  <Select
                    value={formData.profile?.ethnicity || ''}
                    onChange={(value) => handleInputChange('profile.ethnicity', value)}
                    options={ETHNICITY_OPTIONS}
                    placeholder="Select ethnicity..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Occupation
                  </label>
                  <Select
                    value={formData.profile?.occupation || ''}
                    onChange={(value) => handleInputChange('profile.occupation', value)}
                    options={OCCUPATION_OPTIONS}
                    placeholder="Select occupation..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Relationship
                  </label>
                  <Select
                    value={formData.profile?.relationship || ''}
                    onChange={(value) => handleInputChange('profile.relationship', value)}
                    options={RELATIONSHIP_OPTIONS}
                    placeholder="Select relationship type..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Hobbies
                  </label>
                  <input
                    type="text"
                    value={formData.profile?.hobbies || ''}
                    onChange={(e) => handleInputChange('profile.hobbies', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Personality
                  </label>
                  <input
                    type="text"
                    value={formData.profile?.personality || ''}
                    onChange={(e) => handleInputChange('profile.personality', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Language
                  </label>
                  <input
                    type="text"
                    value={formData.profile?.language || ''}
                    onChange={(e) => handleInputChange('profile.language', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* LoRA & Advanced */}
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-white mb-4">LoRA & Advanced</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    LoRA URL
                  </label>
                  <input
                    type="text"
                    value={formData.lora || ''}
                    onChange={(e) => handleInputChange('lora', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://v3.fal.media/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Trigger Word
                  </label>
                  <input
                    type="text"
                    value={formData.trigger || ''}
                    onChange={(e) => handleInputChange('trigger', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., S3RAPHINA"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Visibility
                  </label>
                  <select
                    value={formData.visibility || 'public'}
                    onChange={(e) => handleInputChange('visibility', e.target.value)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="public">Public</option>
                    <option value="hidden">Hidden (Testing)</option>
                    <option value="early_access">Early Access (Paid users only)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Trending Score (0-100)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.trending_score || 0}
                    onChange={(e) => handleInputChange('trending_score', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-4">
              <Link
                href="/dashboard/characters"
                className="px-6 py-2 text-slate-400 hover:text-white transition"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {isLoading ? "Creating..." : "Create Character"}
              </button>
            </div>
          </form>
          )}
        </div>
      </main>
    </div>
  );
}
