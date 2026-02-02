"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, XCircle, DollarSign, AlertTriangle, Users, Gem, Clock } from "lucide-react";
import { createAdminClient } from "@/utils/supabase/admin";

type Affiliate = {
  referrer_id: string;
  referrer_email: string;
  referrer_name: string;
  total_referrals: number;
  pending_count: number;
  rewarded_count: number;
  total_gems_earned: number;
  is_fraud: boolean;
  fraud_reason?: string;
};

export default function AffiliatesPage() {
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAffiliates();
  }, []);

  const loadAffiliates = async () => {
    try {
      setIsLoading(true);
      const supabase = createAdminClient();

      // Get all referrals grouped by referrer
      const { data: referrals, error } = await supabase
        .from('referrals')
        .select('*, referrer:referrer_id(email), referred:referred_user_id(email)');

      if (error) throw error;

      // Group by referrer and calculate stats
      const affiliateMap = new Map<string, Affiliate>();

      referrals?.forEach((referral: any) => {
        const referrerId = referral.referrer_id;
        if (!affiliateMap.has(referrerId)) {
          affiliateMap.set(referrerId, {
            referrer_id: referrerId,
            referrer_email: referral.referrer?.email || 'Unknown',
            referrer_name: referral.referrer?.email || 'Unknown',
            total_referrals: 0,
            pending_count: 0,
            rewarded_count: 0,
            total_gems_earned: 0,
            is_fraud: false,
          });
        }

        const affiliate = affiliateMap.get(referrerId)!;
        affiliate.total_referrals++;
        
        if (referral.status === 'pending') affiliate.pending_count++;
        if (referral.status === 'rewarded') {
          affiliate.rewarded_count++;
          affiliate.total_gems_earned += referral.reward_amount || 50;
        }

        // Simple fraud detection: same email domain or same IP (would need IP tracking)
        // For now, flag if referrer and referred have same email domain
        if (referral.referrer?.email && referral.referred?.email) {
          const referrerDomain = referral.referrer.email.split('@')[1];
          const referredDomain = referral.referred.email.split('@')[1];
          if (referrerDomain === referredDomain) {
            affiliate.is_fraud = true;
            affiliate.fraud_reason = 'Same email domain';
          }
        }
      });

      setAffiliates(Array.from(affiliateMap.values()));
    } catch (error) {
      console.error("Error loading affiliates:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsPaid = async (referrerId: string) => {
    if (!confirm("Mark all pending rewards as paid for this affiliate?")) return;
    
    try {
      const supabase = createAdminClient();
      // Update all pending referrals to rewarded status
      const { error } = await supabase
        .from('referrals')
        .update({ 
          status: 'rewarded',
          rewarded_at: new Date().toISOString(),
        })
        .eq('referrer_id', referrerId)
        .eq('status', 'converted');

      if (error) throw error;
      loadAffiliates();
    } catch (error) {
      console.error('Error marking as paid:', error);
      alert('Failed to mark as paid');
    }
  };

  const totalPending = affiliates.reduce((sum, a) => sum + (a.pending_count * 50), 0);
  const totalGemsEarned = affiliates.reduce((sum, a) => sum + a.total_gems_earned, 0);
  const fraudCount = affiliates.filter(a => a.is_fraud).length;

  return (
    <div className="flex-1">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-white">Affiliate Dashboard</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total Affiliates</p>
                <p className="text-2xl font-bold text-white">{affiliates.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Pending Gems</p>
                <p className="text-2xl font-bold text-white">{totalPending}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total Gems Paid</p>
                <p className="text-2xl font-bold text-white">{totalGemsEarned}</p>
              </div>
              <Gem className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Fraud Flags</p>
                <p className="text-2xl font-bold text-red-400">{fraudCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </div>
        </div>

        {/* Affiliates Table */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Loading affiliates...</p>
          </div>
        ) : affiliates.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-12 text-center">
            <p className="text-slate-400">No affiliates found</p>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800 border-b border-slate-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Referrer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Total Referrals</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Pending</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Rewarded</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Gems Earned</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {affiliates.map((affiliate) => (
                    <tr
                      key={affiliate.referrer_id}
                      className={`hover:bg-slate-800/50 transition ${
                        affiliate.is_fraud ? 'bg-red-950/20 border-l-4 border-red-500' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium text-white">{affiliate.referrer_email}</div>
                          {affiliate.is_fraud && (
                            <AlertTriangle className="h-4 w-4 text-red-400" title={affiliate.fraud_reason} />
                          )}
                        </div>
                        {affiliate.is_fraud && (
                          <div className="text-xs text-red-400 mt-1">{affiliate.fraud_reason}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-white">{affiliate.total_referrals}</td>
                      <td className="px-6 py-4 text-sm text-yellow-400">{affiliate.pending_count}</td>
                      <td className="px-6 py-4 text-sm text-green-400">{affiliate.rewarded_count}</td>
                      <td className="px-6 py-4 text-sm text-purple-400 font-medium">
                        {affiliate.total_gems_earned} 💎
                      </td>
                      <td className="px-6 py-4 text-right">
                        {affiliate.pending_count > 0 && (
                          <button
                            onClick={() => handleMarkAsPaid(affiliate.referrer_id)}
                            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition flex items-center gap-1"
                          >
                            <CheckCircle className="h-4 w-4" />
                            Mark as Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
