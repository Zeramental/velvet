"use client";

import React, { useState, useEffect } from "react";
import { Palette, Type, Eye, Volume2 } from "lucide-react";
import { loadProfileFromDB, saveProfileToDB } from "@/app/lib/db-storage";

export default function AppearanceSettingsPage() {
  const [textSize, setTextSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visualNovelMode, setVisualNovelMode] = useState(false);
  const [voiceAutoPlay, setVoiceAutoPlay] = useState(false);
  const [blurNSFW, setBlurNSFW] = useState(true);

  useEffect(() => {
    // Load saved preferences from database
    const loadSettings = async () => {
      try {
        const profile = await loadProfileFromDB();
        if (profile?.appearance_settings) {
          setTextSize(profile.appearance_settings.textSize || 'base');
          setReducedMotion(profile.appearance_settings.reducedMotion || false);
          setVisualNovelMode(profile.appearance_settings.visualNovelMode || false);
          setVoiceAutoPlay(profile.appearance_settings.voiceAutoPlay || false);
          setBlurNSFW(profile.appearance_settings.blurNSFW !== undefined ? profile.appearance_settings.blurNSFW : true);
        } else {
          // Fallback to localStorage
          if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('appearance-settings');
            if (saved) {
              const parsed = JSON.parse(saved);
              setTextSize(parsed.textSize || 'base');
              setReducedMotion(parsed.reducedMotion || false);
              setVisualNovelMode(parsed.visualNovelMode || false);
              setVoiceAutoPlay(parsed.voiceAutoPlay || false);
              setBlurNSFW(parsed.blurNSFW !== undefined ? parsed.blurNSFW : true);
            }
          }
        }
      } catch (error) {
        console.error('Error loading appearance settings:', error);
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async () => {
    const settings = {
      textSize,
      reducedMotion,
      visualNovelMode,
      voiceAutoPlay,
      blurNSFW,
    };
    
    // Save to database
    try {
      await saveProfileToDB({
        appearance_settings: settings,
      });
    } catch (error) {
      console.error('Error saving appearance settings to DB:', error);
    }
    
    // Also save to localStorage as fallback
    if (typeof window !== 'undefined') {
      localStorage.setItem('appearance-settings', JSON.stringify(settings));
    }
    
    // Apply text size to document
    document.documentElement.style.fontSize = 
      textSize === 'sm' ? '14px' : textSize === 'lg' ? '18px' : '16px';
    
    // Apply reduced motion
    if (reducedMotion) {
      document.documentElement.style.setProperty('--motion-reduce', '1');
    } else {
      document.documentElement.style.removeProperty('--motion-reduce');
    }
  };

  useEffect(() => {
    saveSettings();
  }, [textSize, reducedMotion, visualNovelMode, voiceAutoPlay, blurNSFW]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Appearance</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Customize how Velvet looks and feels
        </p>
      </div>

      {/* Text Size */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Type className="h-5 w-5 text-zinc-400" />
          <h2 className="text-lg font-semibold text-white">Text Size</h2>
        </div>
        <p className="text-sm text-zinc-400 mb-4">
          Adjust the text size for better readability
        </p>
        <div className="flex gap-3">
          {(['sm', 'base', 'lg'] as const).map((size) => (
            <button
              key={size}
              onClick={() => setTextSize(size)}
              className={`flex-1 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                textSize === size
                  ? 'border-purple-500/50 bg-purple-500/20 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900'
              }`}
            >
              {size === 'sm' && 'Small'}
              {size === 'base' && 'Medium'}
              {size === 'lg' && 'Large'}
            </button>
          ))}
        </div>
      </div>

      {/* Reduced Motion */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5 text-zinc-400" />
            <div>
              <h2 className="text-lg font-semibold text-white">Reduced Motion</h2>
              <p className="text-sm text-zinc-400 mt-1">
                Minimize animations and transitions
              </p>
            </div>
          </div>
          <button
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
              reducedMotion ? "bg-purple-600" : "bg-zinc-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                reducedMotion ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Immersion Settings */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white mb-1">Immersion Settings</h2>
          <p className="text-sm text-zinc-400">
            Customize your chat experience
          </p>
        </div>

        {/* Visual Novel Mode */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Palette className="h-5 w-5 text-zinc-400" />
              <div>
                <h3 className="text-base font-semibold text-white">Visual Novel Mode</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Fullscreen backgrounds with dialogue at the bottom (like RPG games)
                </p>
              </div>
            </div>
            <button
              onClick={() => setVisualNovelMode(!visualNovelMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
                visualNovelMode ? "bg-purple-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  visualNovelMode ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Voice Auto-Play */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Volume2 className="h-5 w-5 text-zinc-400" />
              <div>
                <h3 className="text-base font-semibold text-white">Voice Auto-Play</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Automatically play voice messages when received
                </p>
              </div>
            </div>
            <button
              onClick={() => setVoiceAutoPlay(!voiceAutoPlay)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
                voiceAutoPlay ? "bg-purple-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  voiceAutoPlay ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Blur NSFW Images */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-zinc-400" />
              <div>
                <h3 className="text-base font-semibold text-white">Blur NSFW Images</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  Blur sensitive images by default (tap to reveal)
                </p>
              </div>
            </div>
            <button
              onClick={() => setBlurNSFW(!blurNSFW)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-zinc-950 ${
                blurNSFW ? "bg-purple-600" : "bg-zinc-700"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  blurNSFW ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
