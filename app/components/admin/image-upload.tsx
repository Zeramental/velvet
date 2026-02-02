"use client";

import { useState, useRef, DragEvent } from "react";
import { Upload, X, Image as ImageIcon, Star } from "lucide-react";

type ImageFile = {
  file: File;
  preview: string;
  path?: string;
  isHero?: boolean;
  isAvatar?: boolean;
};

type ImageUploadProps = {
  characterId: string;
  existingImages?: string[];
  onImagesChange: (images: string[]) => void;
  onHeroChange?: (heroPath: string | null) => void;
  onAvatarChange?: (avatarPath: string | null) => void;
};

export function ImageUpload({
  characterId,
  existingImages = [],
  onImagesChange,
  onHeroChange,
  onAvatarChange,
}: ImageUploadProps) {
  const [images, setImages] = useState<ImageFile[]>(() => {
    // Initialize with existing images
    return existingImages.map((path) => ({
      file: {} as File,
      preview: path.startsWith('/') ? path : `/${path}`,
      path: path.startsWith('/') ? path : `/${path}`,
      isHero: false,
      isAvatar: false,
    }));
  });
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (files: File[]) => {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    
    if (imageFiles.length === 0) {
      alert("Please select image files only");
      return;
    }

    setUploading(true);

    try {
      const uploadPromises = imageFiles.map(async (file) => {
        // Create preview
        const preview = URL.createObjectURL(file);

        // Upload file
        const formData = new FormData();
        formData.append("file", file);
        formData.append("characterId", characterId);

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();
        return {
          file,
          preview,
          path: data.path,
          isHero: false,
          isAvatar: false,
        };
      });

      const uploadedImages = await Promise.all(uploadPromises);
      const newImages = [...images, ...uploadedImages];
      setImages(newImages);
      
      // Update parent with all image paths
      const imagePaths = newImages.map((img) => img.path || img.preview).filter(Boolean);
      onImagesChange(imagePaths);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload images. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    
    const imagePaths = newImages.map((img) => img.path || img.preview).filter(Boolean);
    onImagesChange(imagePaths);

    // Clear hero/avatar if removed
    const removedImage = images[index];
    if (removedImage.isHero && onHeroChange) {
      onHeroChange(null);
    }
    if (removedImage.isAvatar && onAvatarChange) {
      onAvatarChange(null);
    }
  };

  const setHero = (index: number) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isHero: i === index,
      isAvatar: i === index ? false : img.isAvatar, // Can't be both
    }));
    setImages(newImages);
    
    const heroImage = newImages[index];
    if (onHeroChange) {
      onHeroChange(heroImage.path || heroImage.preview);
    }
  };

  const setAvatar = (index: number) => {
    const newImages = images.map((img, i) => ({
      ...img,
      isAvatar: i === index,
      isHero: i === index ? false : img.isHero, // Can't be both
    }));
    setImages(newImages);
    
    const avatarImage = newImages[index];
    if (onAvatarChange) {
      onAvatarChange(avatarImage.path || avatarImage.preview);
    }
  };

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed transition-colors ${
          dragActive
            ? "border-purple-500 bg-purple-500/10"
            : "border-white/20 bg-black/20"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileInput}
          className="hidden"
        />
        
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <Upload className="mb-3 h-10 w-10 text-white/50" />
          <p className="mb-1 text-sm font-medium text-white">
            {uploading ? "Uploading..." : "Drag & drop images here"}
          </p>
          <p className="mb-4 text-xs text-white/60">
            or{" "}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-purple-400 hover:text-purple-300 underline"
            >
              browse files
            </button>
          </p>
          <p className="text-xs text-white/40">
            Supports: JPG, PNG, GIF, WebP
          </p>
        </div>
      </div>

      {/* Image Grid */}
      {images.length > 0 && (
        <div>
          <h4 className="mb-3 text-sm font-medium text-white/80">
            Uploaded Images ({images.length})
          </h4>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {images.map((image, index) => (
              <div
                key={index}
                className="group relative aspect-square overflow-hidden rounded-lg border border-white/10 bg-black/20"
              >
                <img
                  src={image.preview}
                  alt={`Upload ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                
                {/* Overlay with actions */}
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => setHero(index)}
                    className={`rounded-lg p-2 transition ${
                      image.isHero
                        ? "bg-purple-600 text-white"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                    title="Set as Hero"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setAvatar(index)}
                    className={`rounded-lg p-2 transition ${
                      image.isAvatar
                        ? "bg-pink-600 text-white"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                    title="Set as Avatar"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => removeImage(index)}
                    className="rounded-lg bg-red-600/80 p-2 text-white transition hover:bg-red-600"
                    title="Remove"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Badges */}
                <div className="absolute top-2 left-2 flex gap-1">
                  {image.isHero && (
                    <span className="rounded bg-purple-600 px-1.5 py-0.5 text-[0.65rem] font-medium text-white">
                      Hero
                    </span>
                  )}
                  {image.isAvatar && (
                    <span className="rounded bg-pink-600 px-1.5 py-0.5 text-[0.65rem] font-medium text-white">
                      Avatar
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
