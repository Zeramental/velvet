"use client";

import { useState, useEffect } from "react";
import { Gift, Copy, Check, Share2, MessageCircle, Twitter, Users, Clock, Gem } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { getUserReferralCode, getReferralStats } from "@/app/lib/referrals";

export default function InvitePage() {
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralLink, setReferralLink] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({
    friendsInvited: 0,
    pending: 0,
    gemsEarned: 0,
  });
  const [referralHistory, setReferralHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReferralData();
  }, []);

  async function loadReferralData() {
    try {
      setIsLoading(true);
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setIsLoading(false);
        return;
      }

      // Get referral code
      let code = await getUserReferralCode();
      
      // If no referral code exists, generate one on the fly
      if (!code) {
        // Generate a simple code: VEL-{4 random alphanumeric}
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Exclude confusing chars
        const randomPart = Array.from({ length: 4 }, () => 
          chars[Math.floor(Math.random() * chars.length)]
        ).join('');
        code = `VEL-${randomPart}`;
        
        // Try to save it to the database (non-blocking)
        supabase
          .from('profiles')
          .update({ referral_code: code })
          .eq('user_id', user.id)
          .then(() => {
            console.log('Referral code generated and saved');
          })
          .catch((err) => {
            console.warn('Could not save referral code:', err);
          });
      }
      
      setReferralCode(code);
      
      // Construct referral link
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://velvet.ai';
      const link = `${baseUrl}/invite/${code}`;
      setReferralLink(link);

      // Get stats
      const referralStats = await getReferralStats();
      setStats({
        friendsInvited: referralStats.friendsInvited,
        pending: referralStats.pendingRewards,
        gemsEarned: referralStats.creditsEarned, // This is already in gems (50 per conversion)
      });

      // Get referral history
      const { data: referrals, error } = await supabase
        .from('referrals')
        .select('*, profiles:referred_user_id(display_name, email)')
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && referrals) {
        setReferralHistory(referrals);
      }
    } catch (error) {
      console.error('Error loading referral data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleShare = (platform: 'whatsapp' | 'twitter') => {
    const message = "Come chat with me on Velvet - the most immersive AI companion experience. Join me here:";
    const encodedMessage = encodeURIComponent(`${message} ${referralLink}`);
    
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodedMessage}`, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-600/20 via-pink-600/20 to-purple-600/20 p-8 shadow-[0_0_40px_rgba(168,85,247,0.3)]">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-purple-600/30 to-pink-600/30 border border-purple-500/50">
            <Gift className="h-8 w-8 text-purple-300" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Expand the Circle</h1>
            <p className="text-purple-200/80">
              Invite your friends to Velvet. When they purchase their first Gem Pack, you earn 50 Free Gems instantly.
            </p>
          </div>
        </div>

        {/* Step-by-Step Guide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-sm">
              1
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">Share</h3>
              <p className="text-sm text-purple-200/70">Send your unique link</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-sm">
              2
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">They Join</h3>
              <p className="text-sm text-purple-200/70">Friend signs up & buys Gems</p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/30 flex items-center justify-center text-purple-300 font-bold text-sm">
              3
            </div>
            <div>
              <h3 className="font-semibold text-white mb-1">You Earn</h3>
              <p className="text-sm text-purple-200/70">We drop 50 Gems in your vault</p>
            </div>
          </div>
        </div>
      </div>

      {/* Referral Link Card */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Your Referral Link</h2>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="w-full px-4 py-3 pr-12 bg-zinc-950 border border-zinc-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <button
              onClick={handleCopy}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
              title="Copy link"
            >
              {copied ? (
                <Check className="h-5 w-5 text-green-400" />
              ) : (
                <Copy className="h-5 w-5" />
              )}
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleShare('whatsapp')}
              className="px-4 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white transition-colors flex items-center gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
            <button
              onClick={() => handleShare('twitter')}
              className="px-4 py-3 rounded-xl bg-black hover:bg-zinc-900 border border-zinc-700 text-white transition-colors flex items-center gap-2"
            >
              <Twitter className="h-5 w-5" />
              <span className="hidden sm:inline">Twitter</span>
            </button>
          </div>
        </div>
        {copied && (
          <p className="mt-2 text-sm text-green-400 flex items-center gap-1">
            <Check className="h-4 w-4" />
            Link copied to clipboard!
          </p>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-blue-500/20 border border-blue-500/30">
              <Users className="h-5 w-5 text-blue-400" />
            </div>
            <h3 className="text-sm font-medium text-zinc-400">Friends Invited</h3>
          </div>
          <p className="text-3xl font-bold text-white">{isLoading ? '...' : stats.friendsInvited}</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-yellow-500/20 border border-yellow-500/30">
              <Clock className="h-5 w-5 text-yellow-400" />
            </div>
            <h3 className="text-sm font-medium text-zinc-400">Pending</h3>
          </div>
          <p className="text-3xl font-bold text-white">{isLoading ? '...' : stats.pending}</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-purple-500/20 border border-purple-500/30">
              <Gem className="h-5 w-5 text-purple-400" />
            </div>
            <h3 className="text-sm font-medium text-zinc-400">Gems Earned</h3>
          </div>
          <p className="text-3xl font-bold text-white">{isLoading ? '...' : stats.gemsEarned}</p>
        </div>
      </div>

      {/* Referral History */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Referrals</h2>
        {isLoading ? (
          <div className="text-center py-8 text-zinc-400">Loading...</div>
        ) : referralHistory.length === 0 ? (
          <div className="text-center py-8 text-zinc-400">
            <Users className="h-12 w-12 mx-auto mb-3 text-zinc-600" />
            <p>No referrals yet. Share your link to get started!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-400">Friend</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-400">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-400">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-zinc-400">Reward</th>
                </tr>
              </thead>
              <tbody>
                {referralHistory.map((referral) => (
                  <tr key={referral.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors">
                    <td className="py-3 px-4 text-sm text-white">
                      {referral.profiles?.display_name || referral.profiles?.email || 'Unknown'}
                    </td>
                    <td className="py-3 px-4 text-sm text-zinc-400">
                      {new Date(referral.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                        referral.status === 'rewarded'
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : referral.status === 'converted'
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}>
                        {referral.status === 'rewarded' && <Check className="h-3 w-3" />}
                        {referral.status === 'rewarded' ? 'Rewarded' : referral.status === 'converted' ? 'Converted' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-zinc-400">
                      {referral.status === 'rewarded' ? (
                        <span className="flex items-center gap-1 text-purple-400">
                          <Gem className="h-4 w-4" />
                          50 Gems
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
