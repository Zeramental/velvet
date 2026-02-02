"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Save, Plus, X, Upload, Trash2, Eye } from "lucide-react";
import { ImageUpload } from "@/app/components/admin/image-upload";
import { Select } from "@/app/components/admin/select";
import { KINK_TAGS } from "@/app/lib/constants/tags";
import { 
  HAIR_OPTIONS, 
  EYES_OPTIONS, 
  BODY_OPTIONS, 
  ETHNICITY_OPTIONS,
  OCCUPATION_OPTIONS,
  RELATIONSHIP_OPTIONS 
} from "@/app/lib/constants/character-options";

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
};

export default function AdminCharactersPage() {
  const router = useRouter();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  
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
    heroImage: "",
    avatarImage: "",
  });

  // Load characters on mount
  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      const response = await fetch('/api/admin/characters');
      if (response.ok) {
        const data = await response.json();
        setCharacters(data);
      }
    } catch (error) {
      console.error('Failed to load characters:', error);
    } finally {
      setLoading(false);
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
    // Allow both string and array format
    // If user enters comma-separated, convert to array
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
      return {
        ...prev,
        tags: newTags,
      };
    });
  };


  const handleSave = async () => {
    setSaving(true);
    try {
      // Normalize traits - ensure it's either string or array
      const normalizedTraits = Array.isArray(formData.traits) 
        ? formData.traits 
        : typeof formData.traits === 'string' && formData.traits.includes(',')
          ? formData.traits.split(',').map(t => t.trim()).filter(t => t)
          : formData.traits;

      const characterToSave: Character = {
        ...formData,
        traits: normalizedTraits,
      };

      let updatedCharacters: Character[];
      if (editingIndex !== null) {
        // Update existing
        updatedCharacters = [...characters];
        updatedCharacters[editingIndex] = characterToSave;
      } else {
        // Add new
        updatedCharacters = [...characters, characterToSave];
      }

      const response = await fetch('/api/admin/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCharacters),
      });

      if (response.ok) {
        setCharacters(updatedCharacters);
        resetForm();
        alert('Character saved successfully!');
      } else {
        throw new Error('Failed to save');
      }
    } catch (error) {
      console.error('Error saving character:', error);
      alert('Failed to save character. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (index: number) => {
    setEditingIndex(index);
    setFormData(characters[index]);
    setShowForm(true);
  };

  const handleDelete = async (index: number) => {
    if (!confirm('Are you sure you want to delete this character?')) return;

    try {
      const updatedCharacters = characters.filter((_, i) => i !== index);
      const response = await fetch('/api/admin/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCharacters),
      });

      if (response.ok) {
        setCharacters(updatedCharacters);
        alert('Character deleted successfully!');
      } else {
        throw new Error('Failed to delete');
      }
    } catch (error) {
      console.error('Error deleting character:', error);
      alert('Failed to delete character. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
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
      heroImage: "",
      avatarImage: "",
    });
    setEditingIndex(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-white/60">Loading characters...</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto">
      <header className="space-y-1.5 border-b border-white/10 pb-6">
        <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
          Admin Panel
        </p>
        <h1 className="text-2xl font-semibold text-white">
          Character Management
        </h1>
        <p className="max-w-md text-xs text-white/70 sm:text-sm">
          Create and manage characters for Velvet. All changes are saved to the characters.json file.
        </p>
      </header>

      {/* Action Bar */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-white/60">
          {characters.length} character{characters.length !== 1 ? 's' : ''} total
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500"
        >
          <Plus className="h-4 w-4" />
          New Character
        </button>
      </div>

      {/* Character List */}
      {!showForm && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {characters.map((char, index) => (
            <div
              key={char.id}
              className="group relative rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition hover:bg-white/10 hover:border-white/20"
            >
              <div className="mb-3">
                <h3 className="text-lg font-semibold text-white">{char.name}</h3>
                <p className="text-sm text-white/60">{char.role}</p>
              </div>
              
              <div className="mb-3 space-y-1 text-xs text-white/70">
                <p><span className="text-white/50">ID:</span> {char.id}</p>
                <p><span className="text-white/50">Tags:</span> {char.tags.join(', ') || 'None'}</p>
                {char.profile?.age && (
                  <p><span className="text-white/50">Age:</span> {char.profile.age}</p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(index)}
                  className="flex-1 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs text-white transition hover:bg-white/10"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/20"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Character Form */}
      {showForm && (
        <div className="space-y-6 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              {editingIndex !== null ? 'Edit Character' : 'New Character'}
            </h2>
            <button
              onClick={resetForm}
              className="rounded-lg border border-white/20 bg-white/5 p-2 text-white/70 transition hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
                Basic Information
              </h3>
              
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  ID *
                </label>
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) => handleInputChange('id', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="e.g., 4, matilda"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="Character name"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Role *
                </label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="e.g., The Billionaire Matriarch"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Traits *
                </label>
                <textarea
                  value={Array.isArray(formData.traits) ? formData.traits.join(', ') : formData.traits}
                  onChange={(e) => handleTraitsChange(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="Comma-separated or single string"
                  rows={3}
                />
                <p className="mt-1 text-xs text-white/50">
                  Can be a string or comma-separated list
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Tags * (Multi-select)
                </label>
                <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border border-white/10 bg-black/20 p-3">
                  {KINK_TAGS.map((tag) => (
                    <label
                      key={tag.id}
                      className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 transition hover:bg-white/5"
                    >
                      <input
                        type="checkbox"
                        checked={formData.tags.includes(tag.id)}
                        onChange={() => handleTagToggle(tag.id)}
                        className="h-4 w-4 rounded border-white/20 bg-black/20 text-purple-600 focus:ring-purple-500"
                      />
                      <span className="text-sm text-white/80">{tag.label}</span>
                      <span className="ml-auto text-xs text-white/40">({tag.category})</span>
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
                          className="rounded-full bg-purple-600/20 px-2 py-0.5 text-xs text-purple-300"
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
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
                Context & Description
              </h3>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Context *
                </label>
                <textarea
                  value={formData.context}
                  onChange={(e) => handleInputChange('context', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="Character context and situation"
                  rows={5}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Description *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="Character description"
                  rows={5}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Voice (Optional)
                </label>
                <textarea
                  value={formData.voice || ''}
                  onChange={(e) => handleInputChange('voice', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="Voice & communication style"
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="space-y-4 rounded-lg border border-white/10 bg-black/20 p-4">
            <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
              Appearance
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Hair
                </label>
                <Select
                  value={formData.appearance?.hair || ''}
                  onChange={(value) => handleInputChange('appearance.hair', value)}
                  options={HAIR_OPTIONS}
                  placeholder="Select hair style..."
                />
                {formData.appearance?.hair && formData.appearance.hair !== '' && (
                  <textarea
                    value={formData.appearance?.hair || ''}
                    onChange={(e) => handleInputChange('appearance.hair', e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                    placeholder="Add additional hair details or custom description..."
                    rows={2}
                  />
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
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
                    className="mt-2 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                    placeholder="Additional eye details..."
                    rows={2}
                  />
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Tattoos
                </label>
                <textarea
                  value={formData.appearance?.tattoos || ''}
                  onChange={(e) => handleInputChange('appearance.tattoos', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  rows={2}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Style
                </label>
                <textarea
                  value={formData.appearance?.style || ''}
                  onChange={(e) => handleInputChange('appearance.style', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  rows={2}
                />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Vibe
                </label>
                <textarea
                  value={formData.appearance?.vibe || ''}
                  onChange={(e) => handleInputChange('appearance.vibe', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* Profile */}
          <div className="space-y-4 rounded-lg border border-white/10 bg-black/20 p-4">
            <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
              Profile
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Age
                </label>
                <input
                  type="text"
                  value={formData.profile?.age || ''}
                  onChange={(e) => handleInputChange('profile.age', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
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
                <label className="mb-1.5 block text-xs font-medium text-white/80">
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
                <label className="mb-1.5 block text-xs font-medium text-white/80">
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
                <label className="mb-1.5 block text-xs font-medium text-white/80">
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
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Hobbies
                </label>
                <input
                  type="text"
                  value={formData.profile?.hobbies || ''}
                  onChange={(e) => handleInputChange('profile.hobbies', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Personality
                </label>
                <input
                  type="text"
                  value={formData.profile?.personality || ''}
                  onChange={(e) => handleInputChange('profile.personality', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Language
                </label>
                <input
                  type="text"
                  value={formData.profile?.language || ''}
                  onChange={(e) => handleInputChange('profile.language', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Gallery & LoRA */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
                Gallery Images
              </h3>
              {formData.id ? (
                <ImageUpload
                  characterId={formData.id}
                  existingImages={formData.gallery || []}
                  onImagesChange={(images) => {
                    setFormData(prev => ({ ...prev, gallery: images }));
                  }}
                  onHeroChange={(heroPath) => {
                    setFormData(prev => ({ ...prev, heroImage: heroPath || '' }));
                  }}
                  onAvatarChange={(avatarPath) => {
                    setFormData(prev => ({ ...prev, avatarImage: avatarPath || '' }));
                  }}
                />
              ) : (
                <div className="rounded-lg border border-white/10 bg-black/20 p-4 text-center text-sm text-white/60">
                  Please enter a Character ID first to upload images
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase tracking-wider text-white/70">
                LoRA Configuration (Optional)
              </h3>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  LoRA URL
                </label>
                <input
                  type="text"
                  value={formData.lora || ''}
                  onChange={(e) => handleInputChange('lora', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="https://v3.fal.media/..."
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-white/80">
                  Trigger Word
                </label>
                <input
                  type="text"
                  value={formData.trigger || ''}
                  onChange={(e) => handleInputChange('trigger', e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-purple-500/50 focus:outline-none"
                  placeholder="e.g., S3RAPHINA"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-white/10 pt-6">
            <button
              onClick={handleSave}
              disabled={saving || !formData.id || !formData.name || !formData.role}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Character'}
            </button>
            <button
              onClick={resetForm}
              className="rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
