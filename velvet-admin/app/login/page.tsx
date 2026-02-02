"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { Shield, Mail, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const redirectedFrom = searchParams.get("redirectedFrom");

  // Check if environment variables are available
  // In Next.js, NEXT_PUBLIC_* vars are embedded at build time
  // Access them directly - Next.js automatically exposes NEXT_PUBLIC_* vars to the client
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const hasEnvVars = !!(supabaseUrl && supabaseAnonKey);
  
  // Always log for debugging (check browser console)
  useEffect(() => {
    console.log('Environment check:', {
      hasUrl: !!supabaseUrl,
      hasKey: !!supabaseAnonKey,
      url: supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : 'undefined',
      hasEnvVars,
    });
  }, [supabaseUrl, supabaseAnonKey, hasEnvVars]);

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      // Check environment variables first
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey) {
        setError(
          "Missing Supabase environment variables. " +
          "Please ensure .env.local exists in the velvet-admin directory and restart the dev server."
        );
        setIsLoading(false);
        return;
      }

      const supabase = createClient();
      
      // Check if email is from allow-listed domain
      const allowedDomains = ["velvet.ai", "velvet.com", "fatboy.studio"];
      const emailDomain = email.split("@")[1]?.toLowerCase();
      
      if (!emailDomain || !allowedDomains.includes(emailDomain)) {
        setError("Only @velvet.ai, @velvet.com, and @fatboy.studio email addresses are allowed.");
        setIsLoading(false);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/login/callback`,
        },
      });

      if (signInError) {
        setError(signInError.message);
      } else {
        setMessage("Magic link sent! Check your email.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to send magic link");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-8 shadow-xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Velvet Admin</h1>
              <p className="text-sm text-slate-400">Administrative Console</p>
            </div>
          </div>

          {/* Environment Variables Check - Show only if missing */}
          {!hasEnvVars && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">Missing Supabase environment variables</p>
                <p className="text-xs text-red-300/80">
                  Please ensure .env.local exists in the velvet-admin directory with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then <strong>restart the dev server</strong> (stop with Ctrl+C and run `npm run dev` again).
                </p>
              </div>
            </div>
          )}

          {/* Error from redirect - Only show if env vars are present */}
          {hasEnvVars && errorParam === "auth_failed" && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">Authentication failed</p>
                <p className="text-xs text-red-300/80">
                  The magic link could not be verified. Please try requesting a new magic link, or check the browser console for details.
                </p>
              </div>
            </div>
          )}
          {hasEnvVars && errorParam === "unauthorized" && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 flex items-start gap-2 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">You don't have admin access</p>
                <p className="text-xs text-red-300/80 mb-2">
                  {searchParams.get("reason") === "no_profile" 
                    ? "Your profile doesn't exist in the database yet. You may need to sign up in the main Velvet app first, or have your profile created manually."
                    : searchParams.get("reason") === "not_admin"
                    ? "Your account exists but doesn't have admin role. Run this SQL in Supabase to promote your account:"
                    : searchParams.get("reason") === "query_failed"
                    ? "Failed to query your profile. This might be a permissions issue. Check the browser console for details."
                    : "Your account needs to be promoted to admin role in the database."}
                </p>
                {searchParams.get("reason") === "not_admin" && (
                  <pre className="text-xs bg-slate-900 p-2 rounded mt-2 overflow-x-auto">
{`UPDATE profiles
SET role = 'admin'
WHERE user_id IN (
  SELECT id FROM auth.users 
  WHERE email = '${email || 'your-email@fatboy.studio'}'
);`}
                  </pre>
                )}
                <p className="text-xs text-red-300/60 mt-2">
                  Check the browser console (F12) for detailed error logs.
                </p>
              </div>
            </div>
          )}
          {hasEnvVars && errorParam === "config" && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>Configuration error: Missing Supabase credentials. Please check your .env.local file and restart the dev server.</span>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/50 border border-red-900/50 flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {/* Success message */}
          {message && (
            <div className="mb-4 p-3 rounded-lg bg-blue-950/50 border border-blue-900/50 flex items-center gap-2 text-blue-400 text-sm">
              <Mail className="h-4 w-4" />
              <span>{message}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@velvet.ai"
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-slate-500">
                Only @velvet.ai, @velvet.com, and @fatboy.studio emails are allowed
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Sending..." : "Send Magic Link"}
            </button>
            {!hasEnvVars && (
              <div className="mt-2 p-2 rounded-lg bg-yellow-950/30 border border-yellow-900/30">
                <p className="text-xs text-yellow-400 text-center font-medium">
                  ⚠️ Environment variables may not be loaded
                </p>
                <p className="text-xs text-yellow-300/70 text-center mt-1">
                  If login fails, restart the dev server: Stop (Ctrl+C) then run `npm run dev` again
                </p>
              </div>
            )}
          </form>

          {/* Info */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-xs text-slate-500 text-center">
              No sign up available. Admins must be manually promoted in the database.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
