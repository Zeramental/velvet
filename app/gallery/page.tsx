"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Image as ImageIcon, Download, Trash2, Filter, X, Shield, ShieldCheck } from "lucide-react";
import { getUserSubscription, canAccessGallery, TIER_LIMITS } from "@/app/lib/subscription";
import { isSuperAdmin, setSuperAdmin } from "@/app/lib/admin";
import { getAllChats } from "@/app/lib/storage";

// Character images data - matches the characters page
const CHARACTER_IMAGES: Record<string, { name: string; images: string[]; tags?: string[] }> = {
  '4': {
    name: 'Seraphina Vance',
    images: [
      "/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg",
      "/Wabi_sabi_change_her_clothes_to_a_lolita_outfit_c2d2f184-7103-4edb-af41-d46987ad55a4.jpg",
      "/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg",
      "/Wabi_sabi_make_her_standing_in_front_of_carbon_Mansory_Bugatti_Chiron_472da79c-9de2-4c16-b3b7-28822fc572d9.jpg",
      "/Wabi_sabi_make_her_standing_in_front_of_carbon_Mansory_Bugatti_Chiron_d50d93c7-0342-45b2-9d91-dffb13a680ef.jpg",
    ],
    tags: ['Dominant', 'Billionaire', 'Sugar Mommy', 'Cougar', 'Luxury'],
  },
  // Add more characters as they get images
};

type GalleryImage = {
  url: string;
  characterId: string;
  characterName: string;
  isNSFW?: boolean;
  tags?: string[];
};

export default function GalleryPage() {
  const [subscription, setSubscription] = useState(() => getUserSubscription());
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [chatsWithCharacters, setChatsWithCharacters] = useState<Set<string>>(new Set());
  
  // Filter states
  const [selectedCharacter, setSelectedCharacter] = useState<string>('all');
  const [showNSFW, setShowNSFW] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Check admin status
    setIsAdmin(isSuperAdmin());
    
    // Load gallery images from localStorage
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('gallery-images');
      if (stored) {
        try {
          setGalleryImages(JSON.parse(stored));
        } catch (e) {
          console.error('Error loading gallery:', e);
        }
      }
      
      // Get characters user has chatted with
      const loadChats = async () => {
        const allChats = await getAllChats();
        const characterIds = new Set(
          allChats
            .filter(chat => chat.type === 'character' && chat.characterId)
            .map(chat => chat.characterId!)
        );
        setChatsWithCharacters(characterIds);
      };
      loadChats();
    }
  }, []);

  // Build all available images (admin sees all, users see only their saved + characters they've chatted with)
  const allAvailableImages = useMemo(() => {
    const images: GalleryImage[] = [];
    
    // Add user's saved gallery images
    galleryImages.forEach(url => {
      images.push({
        url,
        characterId: 'saved',
        characterName: 'Saved Image',
        isNSFW: false,
      });
    });
    
    // Add character images
    Object.entries(CHARACTER_IMAGES).forEach(([characterId, data]) => {
      // If admin, show all. Otherwise, only show if user has chatted with this character
      if (isAdmin || chatsWithCharacters.has(characterId)) {
        data.images.forEach(url => {
          // Determine if NSFW based on filename or tags
          const isNSFW = data.tags?.some(tag => 
            ['Dominant', 'Cougar', 'Sugar Mommy'].includes(tag)
          ) || url.toLowerCase().includes('lolita') || false;
          
          images.push({
            url,
            characterId,
            characterName: data.name,
            isNSFW,
            tags: data.tags,
          });
        });
      }
    });
    
    return images;
  }, [galleryImages, isAdmin, chatsWithCharacters]);

  // Filter images
  const filteredImages = useMemo(() => {
    let filtered = allAvailableImages;
    
    // Filter by character
    if (selectedCharacter !== 'all') {
      filtered = filtered.filter(img => img.characterId === selectedCharacter);
    }
    
    // Filter NSFW
    if (!showNSFW) {
      filtered = filtered.filter(img => !img.isNSFW);
    }
    
    return filtered;
  }, [allAvailableImages, selectedCharacter, showNSFW]);

  // Always allow access - admin sees all, regular users see based on chat history
  const hasSubscriptionAccess = canAccessGallery(subscription);
  const galleryLimit = TIER_LIMITS[subscription.tier].galleryLimit;
  const currentCount = galleryImages.length;

  // Get unique characters for filter
  const availableCharacters = useMemo(() => {
    const chars = new Map<string, string>();
    allAvailableImages.forEach(img => {
      if (img.characterId !== 'saved' && !chars.has(img.characterId)) {
        chars.set(img.characterId, img.characterName);
      }
    });
    return Array.from(chars.entries()).map(([id, name]) => ({ id, name }));
  }, [allAvailableImages]);

  const handleDelete = (imageUrl: string) => {
    // Only allow deleting saved images, not character images
    const newImages = galleryImages.filter(url => url !== imageUrl);
    setGalleryImages(newImages);
    localStorage.setItem('gallery-images', JSON.stringify(newImages));
  };

  const handleDownload = async (url: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `gallery-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download image:', error);
    }
  };

  const toggleAdmin = () => {
    const newAdminState = !isAdmin;
    setSuperAdmin(newAdminState);
    setIsAdmin(newAdminState);
    alert(newAdminState ? 'Super Admin Mode Enabled' : 'Super Admin Mode Disabled');
  };

  return (
    <div className="flex h-full flex-col gap-6">
      <header>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/characters"
              className="rounded-full p-2 transition hover:bg-white/5"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5 text-gray-400" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs uppercase tracking-[0.18em] text-white/50">
                  {isAdmin ? 'Super Admin Gallery' : 'Private Gallery'}
                </p>
                {isAdmin && (
                  <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[0.65rem] text-purple-300">
                    ADMIN
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
                {isAdmin ? 'All Character Images' : 'Your saved images'}
              </h1>
              <p className="mt-1 text-sm text-white/70">
                {isAdmin 
                  ? `Viewing all ${filteredImages.length} available images`
                  : galleryLimit === -1 
                    ? `Unlimited storage • ${currentCount} images saved`
                    : `${currentCount} / ${galleryLimit} images saved`
                }
              </p>
            </div>
          </div>
          
          {/* Admin Toggle */}
          <button
            onClick={toggleAdmin}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              isAdmin
                ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.5)]'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            }`}
            title={isAdmin ? 'Disable Super Admin' : 'Enable Super Admin'}
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Admin Mode</span>
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            showFilters
              ? 'bg-purple-600 text-white'
              : 'bg-white/5 text-white/70 hover:bg-white/10'
          }`}
        >
          <Filter className="h-4 w-4" />
          Filters
        </button>
        
        {showFilters && (
          <div className="flex flex-wrap items-center gap-3">
            {/* Character Filter */}
            <select
              value={selectedCharacter}
              onChange={(e) => setSelectedCharacter(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm text-white backdrop-blur-xl focus:border-purple-500/50 focus:outline-none"
            >
              <option value="all">All Characters</option>
              {availableCharacters.map(char => (
                <option key={char.id} value={char.id}>
                  {char.name}
                </option>
              ))}
              <option value="saved">Saved Images</option>
            </select>
            
            {/* NSFW Toggle */}
            <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm text-white backdrop-blur-xl cursor-pointer hover:bg-black/60 transition">
              <input
                type="checkbox"
                checked={showNSFW}
                onChange={(e) => setShowNSFW(e.target.checked)}
                className="rounded border-white/20 text-purple-600 focus:ring-purple-500"
              />
              <span>Show NSFW</span>
            </label>
            
            {/* Clear Filters */}
            {(selectedCharacter !== 'all' || showNSFW) && (
              <button
                onClick={() => {
                  setSelectedCharacter('all');
                  setShowNSFW(false);
                }}
                className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-white/70 hover:bg-white/10 transition"
              >
                <X className="h-4 w-4" />
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Images Grid */}
      {filteredImages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="rounded-full border border-white/10 bg-white/5 p-6">
            <ImageIcon className="h-12 w-12 text-white/40" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">No images found</h3>
            <p className="mt-1 text-sm text-white/70">
              {selectedCharacter !== 'all' || !showNSFW
                ? 'Try adjusting your filters'
                : isAdmin
                  ? 'No character images available yet'
                  : 'Images you save from character chats will appear here'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filteredImages.map((image, index) => (
            <div
              key={`${image.characterId}-${image.url}-${index}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-black/25"
            >
              <img
                src={image.url}
                alt={`${image.characterName} - Image ${index + 1}`}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
              />
              
              {/* Character Badge */}
              {image.characterId !== 'saved' && (
                <div className="absolute top-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-xs text-white backdrop-blur-sm">
                  {image.characterName}
                </div>
              )}
              
              {/* NSFW Badge */}
              {image.isNSFW && (
                <div className="absolute top-2 right-2 rounded-lg bg-red-500/80 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  NSFW
                </div>
              )}
              
              {/* Hover Actions */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                <div className="absolute bottom-2 right-2 flex gap-2">
                  <button
                    onClick={() => handleDownload(image.url)}
                    className="rounded-lg bg-black/60 p-2 text-white transition hover:bg-black/80"
                    title="Download"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  {image.characterId === 'saved' && (
                    <button
                      onClick={() => handleDelete(image.url)}
                      className="rounded-lg bg-black/60 p-2 text-white transition hover:bg-red-500/80"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
