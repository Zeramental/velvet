"use client";

import { useState, useEffect } from "react";
import { X, ExternalLink } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

type Announcement = {
  id: string;
  message: string;
  link_url?: string;
  color_theme: string;
};

export function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    loadAnnouncement();
  }, []);

  async function loadAnnouncement() {
    try {
      const supabase = createClient();
      const now = new Date().toISOString();
      
      // Get all active announcements and filter client-side for date ranges
      const { data: announcements, error } = await supabase
        .from('announcements')
        .select('id, message, link_url, color_theme, starts_at, ends_at')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading announcement:', error);
        return;
      }

      if (!announcements || announcements.length === 0) {
        return;
      }

      // Filter by date range
      const activeAnnouncement = announcements.find((announcement) => {
        const startsAt = announcement.starts_at ? new Date(announcement.starts_at) : null;
        const endsAt = announcement.ends_at ? new Date(announcement.ends_at) : null;
        const nowDate = new Date(now);
        
        const hasStarted = !startsAt || startsAt <= nowDate;
        const hasNotEnded = !endsAt || endsAt >= nowDate;
        
        return hasStarted && hasNotEnded;
      });

      if (activeAnnouncement) {

        // Check if user has dismissed this announcement
        const dismissedId = localStorage.getItem(`announcement_dismissed_${activeAnnouncement.id}`);
        if (!dismissedId) {
          setAnnouncement({
            id: activeAnnouncement.id,
            message: activeAnnouncement.message,
            link_url: activeAnnouncement.link_url,
            color_theme: activeAnnouncement.color_theme,
          });
        }
      }
    } catch (error) {
      console.error('Error in loadAnnouncement:', error);
    }
  }

  const handleDismiss = () => {
    if (announcement) {
      localStorage.setItem(`announcement_dismissed_${announcement.id}`, 'true');
      setIsDismissed(true);
    }
  };

  if (!announcement || isDismissed) return null;

  const themeColors = {
    red: 'bg-red-600/20 border-red-500/30 text-red-300',
    blue: 'bg-blue-600/20 border-blue-500/30 text-blue-300',
    purple: 'bg-purple-600/20 border-purple-500/30 text-purple-300',
    green: 'bg-green-600/20 border-green-500/30 text-green-300',
    yellow: 'bg-yellow-600/20 border-yellow-500/30 text-yellow-300',
  };

  const colorClass = themeColors[announcement.color_theme as keyof typeof themeColors] || themeColors.purple;

  return (
    <div className={`relative border-b ${colorClass} px-4 py-3`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex-1 text-center">
          {announcement.link_url ? (
            <a
              href={announcement.link_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 hover:opacity-80 transition"
            >
              <span className="font-medium">{announcement.message}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : (
            <span className="font-medium">{announcement.message}</span>
          )}
        </div>
        <button
          onClick={handleDismiss}
          className="p-1 rounded hover:bg-white/10 transition text-current opacity-70 hover:opacity-100"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
