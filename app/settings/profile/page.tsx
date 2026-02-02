"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, User, Mail, Lock, Trash2, Download, AlertTriangle, Upload, X } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { saveProfileToDB, loadProfileFromDB, deleteAllUserDataFromDB } from "@/app/lib/db-storage";

const profileSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(50),
  roleplayName: z.string().max(50).optional(),
  bio: z.string().max(1000).optional(),
  email: z.string().email().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileSettingsPage() {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: "",
      roleplayName: "",
      bio: "",
      email: "",
    },
  });

  // Load user data on mount
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        // Try loading from database first
        const profile = await loadProfileFromDB();
        if (profile) {
          setValue("displayName", profile.display_name || "");
          setValue("roleplayName", profile.roleplay_name || "");
          setValue("bio", profile.bio || "");
          setAvatar(profile.avatar_url || null);
        }
        
        // Get email from auth
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setValue("email", user.email || "");
          // Fallback to user metadata if profile not found
          if (!profile) {
            setValue("displayName", user.user_metadata?.display_name || "");
            setValue("roleplayName", user.user_metadata?.roleplay_name || "");
            setValue("bio", user.user_metadata?.bio || "");
            setAvatar(user.user_metadata?.avatar_url || null);
          }
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };
    loadUserData();
  }, [supabase, setValue]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Save to database
      const success = await saveProfileToDB({
        display_name: data.displayName,
        roleplay_name: data.roleplayName,
        bio: data.bio,
        avatar_url: avatar || undefined,
      });

      if (!success) {
        throw new Error("Failed to save profile to database");
      }

      // Also save to localStorage as fallback
      if (typeof window !== "undefined") {
        localStorage.setItem("user-profile", JSON.stringify(data));
      }

      alert("Profile updated successfully!");
    } catch (error: any) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile: " + error.message);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
        // In production, upload to Supabase Storage
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportData = async () => {
    try {
      // Collect all user data from database
      const { getAllChats } = await import("@/app/lib/storage");
      const chats = await getAllChats();
      const profile = await loadProfileFromDB();
      
      const exportData = {
        profile: profile || watch(),
        chats: chats.map(chat => ({
          id: chat.id,
          type: chat.type,
          characterId: chat.characterId,
          messageCount: chat.messageCount,
          lastUpdated: chat.lastUpdated,
          createdAt: chat.createdAt,
        })),
        exportedAt: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `velvet-data-export-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      alert("Data exported successfully!");
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Failed to export data");
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== "DELETE") {
      alert('Please type "DELETE" to confirm');
      return;
    }

    setIsDeleting(true);
    try {
      // Delete all user data from database
      const success = await deleteAllUserDataFromDB();
      if (!success) {
        throw new Error("Failed to delete user data from database");
      }

      // Clear local storage
      if (typeof window !== "undefined") {
        localStorage.clear();
      }

      // Sign out
      await supabase.auth.signOut();

      // Redirect to marketing site
      window.location.href = "https://www.velvet.ai";
    } catch (error: any) {
      console.error("Error deleting account:", error);
      alert("Failed to delete account: " + error.message);
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Profile Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Manage your identity and personal information
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Avatar Upload */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label className="text-sm font-medium text-zinc-100 mb-4 block">
            Profile Picture
          </label>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="h-24 w-24 rounded-full overflow-hidden bg-gradient-to-tr from-purple-500 to-blue-500 border-2 border-white/10">
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <User className="h-12 w-12 text-white/50" />
                  </div>
                )}
              </div>
              <label className="absolute bottom-0 right-0 h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center cursor-pointer hover:bg-purple-500 transition">
                <Upload className="h-4 w-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex-1">
              <p className="text-xs text-zinc-400">
                Upload a profile picture. JPG, PNG up to 2MB.
              </p>
              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar(null)}
                  className="mt-2 text-xs text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Display Name */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label htmlFor="displayName" className="text-sm font-medium text-zinc-100 mb-2 block">
            Display Name
          </label>
          <p className="text-xs text-zinc-400 mb-3">
            What the app calls you
          </p>
          <input
            id="displayName"
            {...register("displayName")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/60"
            placeholder="Enter your display name"
          />
          {errors.displayName && (
            <p className="mt-1 text-xs text-red-400">{errors.displayName.message}</p>
          )}
        </div>

        {/* Roleplay Name */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label htmlFor="roleplayName" className="text-sm font-medium text-zinc-100 mb-2 block">
            Roleplay Name
          </label>
          <p className="text-xs text-zinc-400 mb-3">
            What characters call you (e.g., "Sir", "Mistress", "Kyle")
          </p>
          <input
            id="roleplayName"
            {...register("roleplayName")}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/60"
            placeholder="Enter your roleplay name"
          />
          {errors.roleplayName && (
            <p className="mt-1 text-xs text-red-400">{errors.roleplayName.message}</p>
          )}
        </div>

        {/* Bio/Context */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label htmlFor="bio" className="text-sm font-medium text-zinc-100 mb-2 block">
            Bio / Context
          </label>
          <p className="text-xs text-zinc-400 mb-3">
            What should the AI know about you? (This feeds the Memory Vault)
          </p>
          <textarea
            id="bio"
            {...register("bio")}
            rows={6}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/60 resize-none"
            placeholder="Tell the AI about yourself..."
          />
          {errors.bio && (
            <p className="mt-1 text-xs text-red-400">{errors.bio.message}</p>
          )}
        </div>

        {/* Email (Read-only) */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label htmlFor="email" className="text-sm font-medium text-zinc-100 mb-2 block flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Address
          </label>
          <p className="text-xs text-zinc-400 mb-3">
            Your email address (read-only)
          </p>
          <input
            id="email"
            {...register("email")}
            disabled
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950/50 px-4 py-3 text-sm text-zinc-400 cursor-not-allowed"
          />
        </div>

        {/* Change Password */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label className="text-sm font-medium text-zinc-100 mb-2 block flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Password
          </label>
          <p className="text-xs text-zinc-400 mb-3">
            Change your account password
          </p>
          <button
            type="button"
            onClick={async () => {
              const { error } = await supabase.auth.resetPasswordForEmail(
                watch("email") || "",
                { redirectTo: `${window.location.origin}/settings/profile` }
              );
              if (error) {
                alert("Failed to send password reset: " + error.message);
              } else {
                alert("Password reset email sent!");
              }
            }}
            className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition"
          >
            Change Password
          </button>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 text-sm font-medium text-white hover:bg-white/15 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="rounded-2xl border border-red-900/50 bg-red-950/10 p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
        </div>

        <div className="space-y-4">
          {/* Export Data */}
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
            <div>
              <h3 className="text-sm font-medium text-zinc-100 mb-1">Export Data</h3>
              <p className="text-xs text-zinc-400">
                Download all your chat logs and profile data (GDPR requirement)
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportData}
              className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition"
            >
              <Download className="h-4 w-4" />
              Export
            </button>
          </div>

          {/* Delete Account */}
          <div className="flex items-center justify-between rounded-xl border border-red-900/50 bg-red-950/20 p-4">
            <div>
              <h3 className="text-sm font-medium text-red-400 mb-1">Delete Account</h3>
              <p className="text-xs text-red-400/70">
                Permanently delete your account and all associated data
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              className="rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-950/40 transition"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-red-900/50 bg-zinc-950 p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-400" />
              <h3 className="text-lg font-semibold text-white">Delete Account</h3>
            </div>
            <p className="text-sm text-zinc-400 mb-4">
              This action cannot be undone. All your data will be permanently deleted.
            </p>
            <p className="text-sm text-zinc-300 mb-2 font-medium">
              Type <span className="text-red-400 font-mono">DELETE</span> to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              className="w-full rounded-xl border border-red-900/50 bg-zinc-900 px-4 py-3 text-sm text-zinc-100 mb-4 outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              placeholder="DELETE"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteDialog(false);
                  setDeleteConfirm("");
                }}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-100 hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteConfirm !== "DELETE" || isDeleting}
                className="flex-1 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-950/40 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
