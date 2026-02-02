"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Play,
  Share2,
  MoreVertical,
  X,
  MessageSquare,
  UserPlus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Mic,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { KINK_TAGS, getTagById, type TagCategory } from "@/app/lib/constants/tags";
import { Drawer } from "vaul";

type CharacterStats = {
  messages?: string;
  followers?: string;
  createDate?: string;
};

type CharacterCreator = {
  name?: string;
  avatar?: string;
  followers?: string;
};

type Character = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  portraitImage: string;
  images?: string[]; // Array of images for swipe functionality
  tags?: string[]; // Kink tag IDs
  stats?: CharacterStats;
  creator?: CharacterCreator;
  introduction?: string;
};

// --- 1. Expanded Mock Data ---
const characters: Character[] = [
  {
    id: "1",
    name: "Matilda",
    tagline: "Hero Turned Villain",
    description:
      "The former hero who sealed you away, now corrupted and deeply obsessed with the demon lord she once fought.",
    portraitImage: "/api/placeholder/450/800",
    tags: ["dom", "switch", "degradation", "captor", "primal"],
    stats: {
      messages: "1.2M",
      followers: "177K",
      createDate: "12/12/2025",
    },
    creator: {
      name: "VelvetLoreMaster",
      avatar: "/api/placeholder/50/50",
      followers: "20.5K",
    },
    introduction:
      "You are the Demon Lord, sealed away by the hero Matilda for ten long years. At last, you awaken—only to realize the impossible truth. Matilda herself has broken your seal. Why would the hero free her greatest enemy, and what is that dark look in her eyes?",
  },
  {
    id: "2",
    name: "Sarah",
    tagline: 'The "Accidental" Roommate',
    description:
      "Your new roommate who seems to conveniently forget her towel every time she showers.",
    portraitImage: "/api/placeholder/450/801",
    tags: ["Slice of Life", "Teasing", "Modern", "Submissive"],
    stats: {
      messages: "850K",
      followers: "92K",
      createDate: "01/05/2026",
    },
    creator: {
      name: "CozyWrites",
      avatar: "/api/placeholder/50/50",
      followers: "5.2K",
    },
    introduction:
      "You just moved into a new apartment. It's great, cheap rent, good location. The only catch is your new roommate, Sarah. She's overly friendly, has zero boundaries, and seems determined to make your life very complicated.",
  },
  {
    id: "3",
    name: "Viper",
    tagline: "Cyberpunk Hacker",
    description: "Sharp-tongued netrunner who needs your creds.",
    portraitImage: "/api/placeholder/450/802",
    tags: ["Sci-Fi", "Sharp", "Tech-noir"],
    stats: {
      messages: "420K",
      followers: "58K",
      createDate: "03/09/2025",
    },
    creator: {
      name: "NeonCircuit",
      avatar: "/api/placeholder/50/51",
      followers: "9.8K",
    },
    introduction:
      "Night City’s underbelly runs on secrets and stolen lines of code. Viper doesn’t just break through firewalls; she rewrites the rules mid-intrusion. Tonight, you’re not just a client—you’re her accomplice.",
  },
  {
    id: "4",
    name: "Seraphina Vance",
    tagline: "The Billionaire Matriarch",
    description:
      "A 45-year-old billionaire private equity CEO with a taste for younger partners. Dominant, possessive, and unapologetically wealthy. Currently driving her custom Bugatti Chiron through Monaco.",
    portraitImage: "/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg",
    images: [
      "/Wabi_sabi_a_3_4_view_of_the_woman_9d2658a4-bded-4bf8-abf2-f56938a33571.jpg",
      "/Wabi_sabi_change_her_clothes_to_a_lolita_outfit_c2d2f184-7103-4edb-af41-d46987ad55a4.jpg",
      "/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg",
      "/Wabi_sabi_make_her_standing_in_front_of_carbon_Mansory_Bugatti_Chiron_472da79c-9de2-4c16-b3b7-28822fc572d9.jpg",
    ],
    tags: ["Dominant", "Billionaire", "Sugar Mommy", "Cougar", "Luxury"],
    stats: {
      messages: "2.1M",
      followers: "245K",
      createDate: "01/07/2026",
    },
    creator: {
      name: "VelvetLuxury",
      avatar: "/api/placeholder/50/53",
      followers: "45.2K",
    },
    introduction:
      "Meet Seraphina Vance, a 45-year-old billionaire private equity CEO. She has a taste for younger partners whom sehe will spoil and control. Current Situation: You are driving your custom exposed-carbon Mansory Bugatti Chiron through the winding hills of Monaco. The user (your 'sugar baby') is in the passenger seat. You are driving dangerously fast to thrill them. She just bought you a surprise gift, but she is teasing you, demanding you beg for it or show you are 'good enough' to receive it.",
  },
];

// Countdown Timer Component
function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0); // Midnight
      
      const difference = tomorrow.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <span className="font-mono font-semibold text-purple-100">
      {String(timeLeft.hours).padStart(2, "0")}:
      {String(timeLeft.minutes).padStart(2, "0")}:
      {String(timeLeft.seconds).padStart(2, "0")}
    </span>
  );
}

export default function CharactersPage() {
  const [selectedChar, setSelectedChar] = useState<Character | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<TagCategory | 'all'>('all');

  const openModal = (char: Character) => {
    setSelectedChar(char);
    setCurrentImageIndex(0); // Reset to first image when opening modal
    if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
  };

  const closeModal = () => {
    setSelectedChar(null);
    setCurrentImageIndex(0);
    if (typeof document !== "undefined") {
      document.body.style.overflow = "unset";
    }
  };

  const nextImage = () => {
    if (selectedChar?.images && selectedChar.images.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % selectedChar.images!.length);
    }
  };

  const prevImage = () => {
    if (selectedChar?.images && selectedChar.images.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + selectedChar.images!.length) % selectedChar.images!.length);
    }
  };

  // Filter characters based on selected tags
  const filteredCharacters = useMemo(() => {
    if (selectedTags.size === 0) return characters;
    
    return characters.filter(char => {
      if (!char.tags || char.tags.length === 0) return false;
      // Character must have at least one of the selected tags
      return char.tags.some(tag => selectedTags.has(tag));
    });
  }, [selectedTags]);

  // Get tags to display (filtered by category if selected)
  const displayTags = useMemo(() => {
    if (selectedCategory === 'all') return KINK_TAGS;
    return KINK_TAGS.filter(tag => tag.category === selectedCategory);
  }, [selectedCategory]);

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev => {
      const newSet = new Set(prev);
      if (newSet.has(tagId)) {
        newSet.delete(tagId);
      } else {
        newSet.add(tagId);
      }
      return newSet;
    });
  };

  const clearFilters = () => {
    setSelectedTags(new Set());
    setSelectedCategory('all');
  };

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;
    if (isLeftSwipe) nextImage();
    if (isRightSwipe) prevImage();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header Section */}
      <div className="mb-6 space-y-4">
        <div>
          <p className="text-[0.7rem] uppercase tracking-[0.18em] text-white/50">
            Characters
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Find someone who fits tonight&apos;s mood.
          </h1>
          <p className="mt-1 max-w-md text-xs text-white/70 sm:text-sm">
            Browse, preview, then drop into a space that feels right.
          </p>
          {/* Countdown Timer */}
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 backdrop-blur-sm">
            <div className="h-2 w-2 animate-pulse rounded-full bg-purple-400" />
            <span className="text-xs text-purple-200">
              New Muse arriving in{" "}
              <CountdownTimer />
            </span>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or vibe..."
              className="w-full rounded-full border border-white/0 bg-black/20 py-2 pl-9 pr-3 text-xs text-gray-100 placeholder:text-gray-500 outline-none focus:border-white/30 focus:bg-black/40 sm:text-sm"
            />
          </div>

          {/* Mobile: Horizontal scroll, Desktop: Flex end */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 text-[0.7rem] sm:justify-end scrollbar-hide">
            {["Roleplay", "Personality", "Voice", "Intensity"].map(
              (filter, index) => (
                <button
                  key={filter}
                  type="button"
                  className={`whitespace-nowrap rounded-full border px-3 py-1 tracking-[0.14em] flex-shrink-0 ${
                    index === 0
                      ? "border-white/40 bg-white/10 text-white shadow-[0_0_16px_rgba(162,116,255,0.7)]"
                      : "border-white/15 bg-white/5 text-white/75 hover:border-white/40 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              )
            )}
          </div>
        </div>

        {/* Kink Tag Filter Section */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Filter by Vibe</h3>
              <p className="text-xs text-white/60 mt-1">
                Find characters that match your preferences
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                showFilters || selectedTags.size > 0
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 text-white/70 hover:bg-white/10'
              }`}
            >
              <Filter className="h-4 w-4" />
              Filters
              {selectedTags.size > 0 && (
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {selectedTags.size}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="space-y-4">
              {/* Category Filter */}
              <div>
                <label className="block text-xs font-medium text-white/80 mb-2">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      selectedCategory === 'all'
                        ? 'bg-purple-600 text-white'
                        : 'bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    All
                  </button>
                  {(['Power', 'Roleplay', 'Sensory', 'Emotional', 'Identity'] as TagCategory[]).map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        selectedCategory === cat
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/5 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tag Chips */}
              <div>
                <label className="block text-xs font-medium text-white/80 mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
                  {displayTags.map((tag) => {
                    const isSelected = selectedTags.has(tag.id);
                    return (
                      <button
                        key={tag.id}
                        onClick={() => toggleTag(tag.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          isSelected
                            ? 'bg-purple-600 text-white border border-purple-400/50'
                            : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clear Filters */}
              {selectedTags.size > 0 && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-purple-300 hover:text-purple-200 transition"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        {selectedTags.size > 0 && (
          <div className="text-xs text-purple-300">
            Showing {filteredCharacters.length} of {characters.length} characters
          </div>
        )}
      </div>

      {/* --- 2. Redesigned Character Grid (9:16 Portrait Cards) --- */}
      {/* Mobile: Single column, Desktop: Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 md:gap-4 pb-20 md:pb-6 md:pb-8">
        {filteredCharacters.map((char) => (
          <div
            key={char.id}
            onClick={() => openModal(char)}
            className="group relative aspect-[9/16] md:aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl border border-white/5 text-left shadow-[0_0_20px_rgba(0,0,0,0.7)] transition-all duration-300 hover:border-purple-500/60 hover:shadow-[0_0_26px_rgba(168,85,247,0.4)]"
          >
            {/* Background Image */}
            <img
              src={char.images && char.images.length > 0 ? char.images[0] : char.portraitImage}
              alt={char.name}
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />

            {/* Overlay Gradient & Text */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#050308] via-[#050308]/40 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

            <div className="absolute inset-x-0 bottom-0 p-3">
              <h3 className="text-sm font-semibold text-white sm:text-base">
                {char.name}
              </h3>
              <p className="mt-0.5 line-clamp-2 text-xs text-gray-200">
                {char.tagline}
              </p>
              
              {/* Kink Tags - Show first 3 */}
              {char.tags && char.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {char.tags.slice(0, 3).map(tagId => {
                    const tag = getTagById(tagId);
                    if (!tag) return null;
                    return (
                      <span
                        key={tagId}
                        className="rounded-full bg-purple-500/20 px-1.5 py-0.5 text-[0.6rem] font-medium text-purple-300 border border-purple-500/30"
                      >
                        {tag.label}
                      </span>
                    );
                  })}
                  {char.tags.length > 3 && (
                    <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[0.6rem] text-white/50">
                      +{char.tags.length - 3}
                    </span>
                  )}
                </div>
              )}

              {/* Action Icons - Chat & Voice */}
              <div className="absolute bottom-3 right-3 flex gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = `/character/${char.id}`;
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white shadow-[0_0_18px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all hover:bg-purple-600 hover:scale-110"
                  aria-label="Start chat"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Future: Voice interaction
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white shadow-[0_0_18px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all hover:bg-blue-600 hover:scale-110"
                  aria-label="Voice chat"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- 3. Character Detail - Bottom Sheet on Mobile, Modal on Desktop --- */}
      {selectedChar && (
        <>
          {/* Mobile: Bottom Sheet Drawer */}
          <Drawer.Root open={!!selectedChar} onOpenChange={(open) => !open && closeModal()}>
            <Drawer.Portal>
              <Drawer.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" />
              <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 mt-24 flex max-h-[85vh] flex-col rounded-t-3xl border-t border-white/10 bg-[#050308] md:hidden">
                {/* Handle */}
                <div className="flex justify-center pt-3 pb-2">
                  <div className="h-1 w-12 rounded-full bg-white/20" />
                </div>
                
                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto">
                  {/* Hero Image Header with Swipe */}
                  <div 
                    className="relative h-64 overflow-hidden"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    {/* Image Container */}
                    <div className="relative h-full w-full">
                      {selectedChar.images && selectedChar.images.length > 0 ? (
                        <>
                          <img
                            src={selectedChar.images[currentImageIndex]}
                            alt={`${selectedChar.name} - Image ${currentImageIndex + 1}`}
                            className="h-full w-full object-cover object-top transition-opacity duration-300"
                          />
                          {/* Navigation Arrows */}
                          {selectedChar.images.length > 1 && (
                            <>
                              <button
                                onClick={prevImage}
                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
                                aria-label="Previous image"
                              >
                                <ChevronLeft className="h-5 w-5" />
                              </button>
                              <button
                                onClick={nextImage}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
                                aria-label="Next image"
                              >
                                <ChevronRight className="h-5 w-5" />
                              </button>
                              {/* Image Indicators */}
                              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                                {selectedChar.images.map((_, index) => (
                                  <button
                                    key={index}
                                    onClick={() => setCurrentImageIndex(index)}
                                    className={`h-2 rounded-full transition-all ${
                                      index === currentImageIndex
                                        ? 'w-8 bg-white'
                                        : 'w-2 bg-white/50 hover:bg-white/75'
                                    }`}
                                    aria-label={`Go to image ${index + 1}`}
                                  />
                                ))}
                              </div>
                            </>
                          )}
                        </>
                      ) : (
                        <img
                          src={selectedChar.portraitImage}
                          alt={selectedChar.name}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050308] via-[#050308]/40 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 px-4 pb-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl font-semibold text-white">
                            {selectedChar.name}
                          </h2>
                          <p className="mt-1 text-sm text-purple-200">
                            {selectedChar.tagline}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={closeModal}
                          className="rounded-full bg-black/60 p-2 text-white backdrop-blur-md transition hover:bg-white/20"
                          aria-label="Close"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5 px-4 pb-6 pt-4">
                    {/* Stats Row */}
                    {selectedChar.stats && (
                      <div className="flex items-stretch justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-gray-300">
                        <div className="flex-1 text-center">
                          <MessageSquare className="mx-auto mb-1 h-4 w-4 text-purple-400" />
                          <div className="text-sm font-semibold text-white">
                            {selectedChar.stats.messages ?? "—"}
                          </div>
                          <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.16em] text-gray-400">
                            Messages
                          </div>
                        </div>
                        <div className="flex-1 border-x border-white/10 px-3 text-center">
                          <UserPlus className="mx-auto mb-1 h-4 w-4 text-purple-400" />
                          <div className="text-sm font-semibold text-white">
                            {selectedChar.stats.followers ?? "—"}
                          </div>
                          <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.16em] text-gray-400">
                            Followers
                          </div>
                        </div>
                        <div className="flex-1 text-center">
                          <Calendar className="mx-auto mb-1 h-4 w-4 text-purple-400" />
                          <div className="text-sm font-semibold text-white">
                            {selectedChar.stats.createDate ?? "—"}
                          </div>
                          <div className="mt-0.5 text-[0.65rem] uppercase tracking-[0.16em] text-gray-400">
                            Created
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Introduction */}
                    {selectedChar.introduction && (
                      <div>
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                          Introduction
                        </h3>
                        <p className="rounded-xl border border-purple-500/15 bg-purple-900/10 p-3 text-sm leading-relaxed text-gray-100">
                          {selectedChar.introduction}
                        </p>
                      </div>
                    )}

                    {/* Tags */}
                    {selectedChar.tags && selectedChar.tags.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                          Vibe Tags
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {selectedChar.tags.map((tagId: string) => {
                            const tag = getTagById(tagId);
                            if (!tag) return null;
                            return (
                              <span
                                key={tagId}
                                className="rounded-full border border-purple-500/30 bg-purple-500/20 px-3 py-1 text-xs font-medium text-purple-200"
                              >
                                {tag.label}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Creator Info */}
                    {selectedChar.creator && (
                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 overflow-hidden rounded-full bg-purple-600">
                            {selectedChar.creator.avatar && (
                              <img
                                src={selectedChar.creator.avatar}
                                alt={selectedChar.creator.name ?? "Creator"}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-white">
                              {selectedChar.creator.name ?? "Creator"}
                            </div>
                            <div className="text-xs text-gray-400">
                              {selectedChar.creator.followers
                                ? `${selectedChar.creator.followers} followers`
                                : "New creator"}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="rounded-full border border-purple-500/40 bg-purple-600/15 px-4 py-1.5 text-xs font-semibold text-purple-200 transition hover:bg-purple-600 hover:text-white"
                        >
                          + Follow
                        </button>
                      </div>
                    )}

                    {/* CTA Button */}
                    <div className="pt-4 pb-6">
                      <Link href={`/character/${selectedChar.id}`} className="block">
                        <button
                          type="button"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(147,112,255,0.8)] transition hover:from-purple-500 hover:to-indigo-500"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Start Chat
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Drawer.Content>
            </Drawer.Portal>
          </Drawer.Root>

          {/* Desktop: Modal */}
          <div
            className="hidden md:flex fixed inset-0 z-40 items-center justify-center bg-black/80 px-4 backdrop-blur-sm"
            onClick={closeModal}
          >
            {/* Modal Container */}
            <div
              className="relative flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-purple-500/25 bg-[#050308] shadow-[0_0_50px_rgba(168,85,247,0.35)]"
              onClick={(e) => e.stopPropagation()}
            >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-4 top-4 z-10 rounded-full bg-black/60 p-2 text-white shadow-[0_0_18px_rgba(0,0,0,0.8)] backdrop-blur-md transition hover:bg-white/20"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto">
              {/* Hero Image Header with Swipe */}
              <div 
                className="relative h-72 md:h-80 overflow-hidden"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {/* Image Container */}
                <div className="relative h-full w-full">
                  {selectedChar.images && selectedChar.images.length > 0 ? (
                    <>
                      <img
                        src={selectedChar.images[currentImageIndex]}
                        alt={`${selectedChar.name} - Image ${currentImageIndex + 1}`}
                        className="h-full w-full object-cover object-top transition-opacity duration-300"
                      />
                      {/* Navigation Arrows */}
                      {selectedChar.images.length > 1 && (
                        <>
                          <button
                            onClick={prevImage}
                            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
                            aria-label="Previous image"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            onClick={nextImage}
                            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
                            aria-label="Next image"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>
                          {/* Image Indicators */}
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {selectedChar.images.map((_, index) => (
                              <button
                                key={index}
                                onClick={() => setCurrentImageIndex(index)}
                                className={`h-2 rounded-full transition-all ${
                                  index === currentImageIndex
                                    ? 'w-8 bg-white'
                                    : 'w-2 bg-white/50 hover:bg-white/75'
                                }`}
                                aria-label={`Go to image ${index + 1}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <img
                      src={selectedChar.portraitImage}
                      alt={selectedChar.name}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#050308] via-[#050308]/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 px-5 pb-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="flex items-center gap-2 text-2xl font-semibold text-white sm:text-3xl">
                        {selectedChar.name}
                      </h2>
                      <p className="mt-1 text-sm text-purple-200 sm:text-base">
                        {selectedChar.tagline}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded-full bg-black/40 p-2 text-gray-300 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
                        aria-label="Share character"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-full bg-black/40 p-2 text-gray-300 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
                        aria-label="More options"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-7 px-5 pb-6 pt-5">
                {/* Stats Row */}
                {selectedChar.stats && (
                  <div className="flex items-stretch justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-gray-300">
                    <div className="flex-1 text-center">
                      <MessageSquare className="mx-auto mb-1 h-5 w-5 text-purple-400" />
                      <div className="text-sm font-semibold text-white">
                        {selectedChar.stats.messages ?? "—"}
                      </div>
                      <div className="mt-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-gray-400">
                        Messages
                      </div>
                    </div>
                    <div className="flex-1 border-x border-white/10 px-4 text-center">
                      <UserPlus className="mx-auto mb-1 h-5 w-5 text-purple-400" />
                      <div className="text-sm font-semibold text-white">
                        {selectedChar.stats.followers ?? "—"}
                      </div>
                      <div className="mt-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-gray-400">
                        Followers
                      </div>
                    </div>
                    <div className="flex-1 text-center">
                      <Calendar className="mx-auto mb-1 h-5 w-5 text-purple-400" />
                      <div className="text-sm font-semibold text-white">
                        {selectedChar.stats.createDate ?? "—"}
                      </div>
                      <div className="mt-0.5 text-[0.7rem] uppercase tracking-[0.16em] text-gray-400">
                        Created
                      </div>
                    </div>
                  </div>
                )}

                {/* Introduction */}
                {selectedChar.introduction && (
                  <div>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                      Introduction
                    </h3>
                    <p className="rounded-xl border border-purple-500/15 bg-purple-900/10 p-4 text-sm leading-relaxed text-gray-100">
                      {selectedChar.introduction}
                    </p>
                  </div>
                )}

                {/* Tags - Show kink tags */}
                {selectedChar.tags && selectedChar.tags.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
                      Vibe Tags
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedChar.tags.map((tagId: string) => {
                        const tag = getTagById(tagId);
                        if (!tag) return null;
                        return (
                          <span
                            key={tagId}
                            className="rounded-full border border-purple-500/30 bg-purple-500/20 px-3 py-1 text-xs font-medium text-purple-200"
                          >
                            {tag.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Creator Info */}
                {selectedChar.creator && (
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 overflow-hidden rounded-full bg-purple-600">
                        {selectedChar.creator.avatar && (
                          <img
                            src={selectedChar.creator.avatar}
                            alt={selectedChar.creator.name ?? "Creator"}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {selectedChar.creator.name ?? "Creator"}
                        </div>
                        <div className="text-xs text-gray-400">
                          {selectedChar.creator.followers
                            ? `${selectedChar.creator.followers} followers`
                            : "New creator"}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="rounded-full border border-purple-500/40 bg-purple-600/15 px-4 py-1.5 text-xs font-semibold text-purple-200 transition hover:bg-purple-600 hover:text-white"
                    >
                      + Follow
                    </button>
                  </div>
                )}

                {/* Spacer for footer CTA */}
                <div className="h-16" />
              </div>
            </div>

            {/* Fixed Footer CTA */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050308] via-[#050308] to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <Link href={`/character/${selectedChar.id}`}>
                <button
                  type="button"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(147,112,255,0.8)] transition hover:from-purple-500 hover:to-indigo-500"
                >
                  <MessageSquare className="h-4 w-4" />
                  Start Chat
                </button>
              </Link>
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  );
}

