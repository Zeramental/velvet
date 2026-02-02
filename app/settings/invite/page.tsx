"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Users, Copy, Check, Gift, Share2, Twitter, MessageCircle } from "lucide-react";

export default function InvitePage() {
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({
    friendsInvited: 0,
    creditsEarned: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReferralData();
  }, []);

  const loadReferralData = async () => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Get user's referral code
      const { data: profile } = await supabase
        .from("profiles")
        .select("referral_code")
        .eq("user_id", user.id)
        .single();

      if (profile?.referral_code) {
        setReferralCode(profile.referral_code);
        const link = `${window.location.origin}/invite/${profile.referral_code}`;
        setInviteLink(link);
      }

      // Get referral stats
      const { data: referrals } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user.id);

      if (referrals) {
        const friendsInvited = referrals.length;
        const creditsEarned = referrals
          .filter((r) => r.status === "rewarded")
          .reduce((sum, r) => sum + (r.reward_amount || 0), 0);
        
        setStats({
          friendsInvited,
          creditsEarned,
        });
      }
    } catch (error) {
      console.error("Error loading referral data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = (platform: "twitter" | "whatsapp") => {
    const text = `Join me on Velvet! Use my invite link: ${inviteLink}`;
    
    if (platform === "twitter") {
      const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank");
    } else if (platform === "whatsapp") {
      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-white">Invite & Earn</h1>
          <p className="text-sm text-zinc-400 mt-1">Share Velvet with friends and earn rewards</p>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-white">Invite & Earn</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Share Velvet with friends and earn 50 credits when they make their first purchase
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="h-5 w-5 text-purple-400" />
            <h2 className="text-lg font-semibold text-white">Friends Invited</h2>
          </div>
          <p className="text-3xl font-bold text-white">{stats.friendsInvited}</p>
          <p className="text-xs text-zinc-400 mt-1">People who joined via your link</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <Gift className="h-5 w-5 text-purple-400" />
            <h2 className="text-lg font-semibold text-white">Credits Earned</h2>
          </div>
          <p className="text-3xl font-bold text-white">{stats.creditsEarned}</p>
          <p className="text-xs text-zinc-400 mt-1">Total credits from referrals</p>
        </div>
      </div>

      {/* Invite Link */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Your Invite Link</h2>
        
        {referralCode ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inviteLink}
                readOnly
                className="flex-1 px-4 py-3 bg-zinc-950 border border-zinc-700 rounded-xl text-sm text-zinc-300 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/60"
              />
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-medium transition"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div>
              <p className="text-xs text-zinc-400 mb-2">Your Referral Code:</p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-600/20 border border-purple-600/30 rounded-lg">
                <span className="text-sm font-mono text-purple-300">{referralCode}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-zinc-400 mb-4">Generating your referral code...</p>
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600 mx-auto"></div>
          </div>
        )}
      </div>

      {/* Social Share */}
      {referralCode && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Share on Social Media</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleShare("twitter")}
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition"
            >
              <Twitter className="h-4 w-4" />
              Share on X
            </button>
            <button
              onClick={() => handleShare("whatsapp")}
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition"
            >
              <MessageCircle className="h-4 w-4" />
              Share on WhatsApp
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition"
            >
              <Share2 className="h-4 w-4" />
              Copy Link
            </button>
          </div>
        </div>
      )}

      {/* How It Works */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">How It Works</h2>
        <ol className="space-y-3 text-sm text-zinc-300">
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600/20 border border-purple-600/30 flex items-center justify-center text-purple-300 font-medium text-xs">
              1
            </span>
            <span>Share your unique invite link with friends</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600/20 border border-purple-600/30 flex items-center justify-center text-purple-300 font-medium text-xs">
              2
            </span>
            <span>They sign up using your link</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-600/20 border border-purple-600/30 flex items-center justify-center text-purple-300 font-medium text-xs">
              3
            </span>
            <span>When they make their first credit purchase, you automatically earn 50 credits!</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
