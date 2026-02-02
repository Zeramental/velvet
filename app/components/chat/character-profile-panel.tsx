"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Phone, Image as ImageIcon, Briefcase, Heart, Globe, User, Sparkles, X } from "lucide-react";

type CharacterProfile = {
  name: string;
  role: string;
  gallery?: string[];
  profile?: {
    age?: string;
    body?: string;
    ethnicity?: string;
    occupation?: string;
    relationship?: string;
    hobbies?: string;
    personality?: string;
    language?: string;
  };
};

type CharacterProfilePanelProps = {
  character: CharacterProfile;
  onGenerateImage?: () => void;
  subscription?: {
    tier: 'free' | 'gold' | 'noir';
  };
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
};

export function CharacterProfilePanel({ character, onGenerateImage, subscription, isCollapsed = false, onToggleCollapse }: CharacterProfilePanelProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const gallery = character.gallery || [];
  const profile = character.profile || {};
  
  const nextImage = () => {
    if (gallery.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % gallery.length);
    }
  };

  const prevImage = () => {
    if (gallery.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
    }
  };

  const profileItems = [
    { label: 'AGE', value: profile.age, icon: User },
    { label: 'BODY', value: profile.body, icon: Sparkles },
    { label: 'ETHNICITY', value: profile.ethnicity, icon: Globe },
    { label: 'OCCUPATION', value: profile.occupation, icon: Briefcase },
    { label: 'RELATIONSHIP', value: profile.relationship, icon: Heart },
    { label: 'LANGUAGE', value: profile.language, icon: Globe },
  ].filter(item => item.value); // Only show items with values

  if (isCollapsed) {
    return (
      <div className="hidden lg:flex w-16 flex-col border-l border-white/5 bg-zinc-900/50 items-center py-4">
        <button
          onClick={onToggleCollapse}
          className="rounded-lg p-2 text-white/70 hover:bg-white/5 hover:text-white transition"
          aria-label="Expand profile"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex w-80 flex-col border-l border-white/5 bg-zinc-900/50 relative">
      {/* Collapse Button */}
      <button
        onClick={onToggleCollapse}
        className="absolute -left-3 top-6 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-zinc-900/90 text-white shadow-lg backdrop-blur-sm transition hover:bg-zinc-800"
        aria-label="Collapse profile"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
      {/* Image Carousel - ~40% of height */}
      <div className="relative h-[40vh] min-h-[280px] overflow-hidden bg-zinc-950">
        {gallery.length > 0 ? (
          <>
            <img
              src={gallery[currentImageIndex]}
              alt={`${character.name} - Image ${currentImageIndex + 1}`}
              className="h-full w-full object-cover object-top"
            />
            
            {/* Navigation Arrows */}
            {gallery.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                
                {/* Image Indicators */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {gallery.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`h-1.5 rounded-full transition-all ${
                        index === currentImageIndex
                          ? 'w-6 bg-white'
                          : 'w-1.5 bg-white/50 hover:bg-white/75'
                      }`}
                      aria-label={`Go to image ${index + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
            
            {/* Image Counter */}
            {gallery.length > 1 && (
              <div className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs text-white backdrop-blur-sm">
                {currentImageIndex + 1} / {gallery.length}
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center bg-zinc-900">
            <div className="text-center text-zinc-500">
              <ImageIcon className="mx-auto h-12 w-12 mb-2 opacity-50" />
              <p className="text-xs">No images available</p>
            </div>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Name & Role */}
        <div>
          <h2 className="text-xl font-semibold text-white">{character.name}</h2>
          <p className="mt-1 text-sm text-zinc-400">{character.role}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-xl bg-green-600/20 border border-green-500/30 px-4 py-3 text-sm font-medium text-green-300 transition hover:bg-green-600/30"
            disabled
            title="Coming soon"
          >
            <Phone className="h-4 w-4" />
            Call Me
          </button>
          <button
            type="button"
            onClick={onGenerateImage}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-4 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] transition hover:from-violet-500 hover:to-purple-500"
          >
            <ImageIcon className="h-4 w-4" />
            Generate Image
          </button>
        </div>

        {/* About Me Grid */}
        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">
            About Me
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {profileItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="rounded-lg border border-white/5 bg-zinc-950/50 p-3"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <Icon className="h-3.5 w-3.5 text-violet-400/60" />
                    <span className="text-[0.65rem] font-medium uppercase tracking-wider text-zinc-500">
                      {item.label}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">{item.value}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Info */}
        {profile.hobbies && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Hobbies
            </h4>
            <p className="text-sm text-zinc-300">{profile.hobbies}</p>
          </div>
        )}

        {profile.personality && (
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Personality
            </h4>
            <p className="text-sm text-zinc-300">{profile.personality}</p>
          </div>
        )}
      </div>
    </div>
  );
}
