"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Edit, Trash2, GripVertical, Eye, EyeOff } from "lucide-react";
import { createAdminClient } from "@/utils/supabase/admin";
import { ImageUpload } from "@/app/components/image-upload";
import { X } from "lucide-react";

type MarketingSlide = {
  id: string;
  headline: string;
  subheadline?: string;
  cta_text?: string;
  cta_url?: string;
  image_path: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
};

export default function HeroBannersPage() {
  const [slides, setSlides] = useState<MarketingSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<MarketingSlide | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    try {
      setIsLoading(true);
      const supabase = createAdminClient();
      
      const { data, error } = await supabase
        .from("marketing_slides")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      setSlides(data || []);
    } catch (error) {
      console.error("Error loading slides:", error);
      alert("Failed to load slides");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (slideData: Partial<MarketingSlide>) => {
    try {
      const supabase = createAdminClient();

      if (editingSlide) {
        // Update existing
        const { error } = await supabase
          .from("marketing_slides")
          .update(slideData)
          .eq("id", editingSlide.id);

        if (error) throw error;
      } else {
        // Create new - set sort_order to end
        const maxOrder = slides.length > 0 
          ? Math.max(...slides.map(s => s.sort_order)) 
          : -1;
        
        const { error } = await supabase
          .from("marketing_slides")
          .insert([{ ...slideData, sort_order: maxOrder + 1 }]);

        if (error) throw error;
      }

      await loadSlides();
      setIsDrawerOpen(false);
      setEditingSlide(null);
    } catch (error: any) {
      console.error("Error saving slide:", error);
      alert(`Failed to save slide: ${error.message}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this slide?")) return;

    try {
      const supabase = createAdminClient();
      const { error } = await supabase
        .from("marketing_slides")
        .delete()
        .eq("id", id);

      if (error) throw error;
      await loadSlides();
    } catch (error: any) {
      console.error("Error deleting slide:", error);
      alert(`Failed to delete slide: ${error.message}`);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const supabase = createAdminClient();
      const { error } = await supabase
        .from("marketing_slides")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;
      await loadSlides();
    } catch (error: any) {
      console.error("Error toggling active:", error);
      alert(`Failed to update slide: ${error.message}`);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newSlides = [...slides];
    const draggedSlide = newSlides[draggedIndex];
    newSlides.splice(draggedIndex, 1);
    newSlides.splice(index, 0, draggedSlide);
    setSlides(newSlides);
  };

  const handleDragEnd = async () => {
    if (draggedIndex === null) return;

    try {
      const supabase = createAdminClient();
      
      // Update sort_order for all slides
      const updates = slides.map((slide, index) => ({
        id: slide.id,
        sort_order: index,
      }));

      for (const update of updates) {
        await supabase
          .from("marketing_slides")
          .update({ sort_order: update.sort_order })
          .eq("id", update.id);
      }

      setDraggedIndex(null);
      await loadSlides();
    } catch (error: any) {
      console.error("Error reordering slides:", error);
      alert(`Failed to reorder slides: ${error.message}`);
    }
  };

  const getImageUrl = (imagePath: string) => {
    const supabase = createAdminClient();
    const { data } = supabase.storage.from("marketing-assets").getPublicUrl(imagePath);
    return data.publicUrl;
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
              <h1 className="text-2xl font-bold text-white">Hero Banner Manager</h1>
            </div>
            <button
              onClick={() => {
                setEditingSlide(null);
                setIsDrawerOpen(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <Plus className="h-4 w-4" />
              New Slide
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Loading slides...</p>
          </div>
        ) : slides.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 mb-4">No slides found</p>
            <button
              onClick={() => {
                setEditingSlide(null);
                setIsDrawerOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <Plus className="h-4 w-4" />
              Create First Slide
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className="bg-slate-900 border border-slate-800 rounded-lg p-4 hover:border-blue-600/50 transition cursor-move"
              >
                <div className="flex items-start gap-4">
                  <div className="flex items-center gap-2 pt-2">
                    <GripVertical className="h-5 w-5 text-slate-500" />
                    <span className="text-xs text-slate-500">#{index + 1}</span>
                  </div>

                  {slide.image_path && (
                    <img
                      src={getImageUrl(slide.image_path)}
                      alt={slide.headline}
                      className="w-32 h-20 object-cover rounded border border-slate-700"
                    />
                  )}

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-1">
                          {slide.headline}
                        </h3>
                        {slide.subheadline && (
                          <p className="text-sm text-slate-400 mb-2">
                            {slide.subheadline}
                          </p>
                        )}
                        {slide.cta_text && slide.cta_url && (
                          <p className="text-xs text-slate-500">
                            CTA: {slide.cta_text} → {slide.cta_url}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleActive(slide.id, slide.is_active)}
                          className={`p-2 rounded-lg transition ${
                            slide.is_active
                              ? "bg-green-600/20 text-green-400 hover:bg-green-600/30"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                          title={slide.is_active ? "Deactivate" : "Activate"}
                        >
                          {slide.is_active ? (
                            <Eye className="h-4 w-4" />
                          ) : (
                            <EyeOff className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setEditingSlide(slide);
                            setIsDrawerOpen(true);
                          }}
                          className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(slide.id)}
                          className="p-2 bg-red-950/50 hover:bg-red-900/50 text-red-400 rounded-lg transition border border-red-900/50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Edit/Create Drawer */}
      {isDrawerOpen && (
        <SlideDrawer
          slide={editingSlide}
          onClose={() => {
            setIsDrawerOpen(false);
            setEditingSlide(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function SlideDrawer({
  slide,
  onClose,
  onSave,
}: {
  slide: MarketingSlide | null;
  onClose: () => void;
  onSave: (data: Partial<MarketingSlide>) => void;
}) {
  const [formData, setFormData] = useState<Partial<MarketingSlide>>({
    headline: slide?.headline || "",
    subheadline: slide?.subheadline || "",
    cta_text: slide?.cta_text || "",
    cta_url: slide?.cta_url || "",
    image_path: slide?.image_path || "",
    is_active: slide?.is_active ?? false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.headline || !formData.image_path) {
      alert("Headline and image are required");
      return;
    }
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {slide ? "Edit Slide" : "New Slide"}
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Background Image *
              </label>
              <ImageUpload
                onUploadComplete={(path) =>
                  setFormData({ ...formData, image_path: path })
                }
                existingImagePath={formData.image_path}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Headline *
              </label>
              <input
                type="text"
                required
                value={formData.headline}
                onChange={(e) =>
                  setFormData({ ...formData, headline: e.target.value })
                }
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Main headline text"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Subheadline
              </label>
              <input
                type="text"
                value={formData.subheadline}
                onChange={(e) =>
                  setFormData({ ...formData, subheadline: e.target.value })
                }
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Optional smaller text"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  CTA Button Text
                </label>
                <input
                  type="text"
                  value={formData.cta_text}
                  onChange={(e) =>
                    setFormData({ ...formData, cta_text: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Get Gems Now"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  CTA URL
                </label>
                <input
                  type="text"
                  value={formData.cta_url}
                  onChange={(e) =>
                    setFormData({ ...formData, cta_url: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., /settings/billing"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) =>
                  setFormData({ ...formData, is_active: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="is_active" className="text-sm text-slate-300">
                Active (visible on site)
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                {slide ? "Update Slide" : "Create Slide"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
