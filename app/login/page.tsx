"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  // Check for referral code and vibe param on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get("ref");
    const vibe = urlParams.get("vibe");
    
    // Store referral code if found
    const cookies = document.cookie.split(";");
    const referralCookie = cookies.find((c) => c.trim().startsWith("velvet_referral_code="));
    const cookieCode = referralCookie?.split("=")[1];
    
    if (refCode || cookieCode) {
      const code = refCode || cookieCode;
      const expires = new Date();
      expires.setTime(expires.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
      document.cookie = `velvet_referral_code=${code}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    }
    
    // Store preferred_style (vibe) for onboarding funnel personalization
    if (vibe && ['anime', 'realistic', 'fantasy'].includes(vibe.toLowerCase())) {
      const expires = new Date();
      expires.setTime(expires.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
      document.cookie = `velvet_preferred_style=${vibe.toLowerCase()}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });

        if (signUpError) throw signUpError;

        // Handle referral code if present
        if (signUpData.user) {
          const cookies = document.cookie.split(";");
          const referralCookie = cookies.find((c) => c.trim().startsWith("velvet_referral_code="));
          const referralCode = referralCookie?.split("=")[1];
          
          if (referralCode) {
            try {
              await fetch("/api/referrals/link", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  user_id: signUpData.user.id,
                  referral_code: referralCode,
                }),
              });
              document.cookie = "velvet_referral_code=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            } catch (err) {
              console.error("Error linking referral:", err);
            }
          }
          
          const vibeCookie = cookies.find((c) => c.trim().startsWith("velvet_preferred_style="));
          const preferredStyle = vibeCookie?.split("=")[1]?.trim();
          if (preferredStyle) {
            try {
              await fetch("/api/profile/preferred-style", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ preferred_style: preferredStyle }),
              });
              document.cookie = "velvet_preferred_style=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            } catch (err) {
              console.error("Error saving preferred style:", err);
            }
          }
        }

        // Show success message for sign up
        setError(null);
        alert("Check your email to confirm your account!");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        // Save preferred_style if present (from vibe param)
        const cookies = document.cookie.split(";");
        const vibeCookie = cookies.find((c) => c.trim().startsWith("velvet_preferred_style="));
        const preferredStyle = vibeCookie?.split("=")[1]?.trim();
        if (preferredStyle) {
          try {
            await fetch("/api/profile/preferred-style", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ preferred_style: preferredStyle }),
            });
            document.cookie = "velvet_preferred_style=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          } catch (err) {
            console.error("Error saving preferred style:", err);
          }
        }

        // Redirect to dashboard on success
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Image
              src="/Adobe Express - file.png"
              alt="Velvet Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <h1 className="text-3xl font-bold text-white">Velvet</h1>
          </div>
          <p className="text-sm text-white/60">
            {isSignUp
              ? "Create your account to begin"
              : "Welcome back. Sign in to continue"}
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-[0_0_40px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-xs font-medium uppercase tracking-[0.16em] text-white/70"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-10 py-3 text-sm text-white placeholder:text-white/40 focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="text-xs font-medium uppercase tracking-[0.16em] text-white/70"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-10 py-3 text-sm text-white placeholder:text-white/40 focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.7)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "Processing..."
                : isSignUp
                ? "Sign Up"
                : "Sign In"}
            </button>
          </form>

          {/* Forgot Password */}
          {!isSignUp && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={async () => {
                  if (!email) {
                    setError("Enter your email address first");
                    return;
                  }
                  try {
                    const { createClient } = await import("@/utils/supabase/client");
                    const supabase = createClient();
                    const { error } = await supabase.auth.resetPasswordForEmail(email, {
                      redirectTo: `${window.location.origin}/login?reset=true`,
                    });
                    if (error) throw error;
                    setError(null);
                    alert("Password reset link sent to your email!");
                  } catch (err: any) {
                    setError(err.message || "Failed to send reset email");
                  }
                }}
                className="text-xs text-purple-400/80 hover:text-purple-300 transition-colors"
              >
                Forgot your password?
              </button>
            </div>
          )}

          {/* Toggle Sign Up/Sign In */}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
              }}
              className="text-xs text-white/60 hover:text-white/80 transition-colors"
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-white/40">
          By continuing, you agree to Velvet's Terms of Service
        </p>
      </div>
    </div>
  );
}
