"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { Users, Sparkles, CreditCard, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCharacters: 0,
    pendingPayouts: 0,
    totalCredits: 0,
  });
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      const supabase = createClient();
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      
      if (!currentUser) {
        router.push("/login");
        return;
      }

      setUser(currentUser);

      // Load real stats
      try {
        const adminSupabase = await import('@/utils/supabase/admin').then(m => m.createAdminClient());
        
        // Get total users
        const { data: { users } } = await adminSupabase.auth.admin.listUsers();
        const totalUsers = users?.length || 0;

        // Get total characters (from JSON file via API)
        let totalCharacters = 0;
        try {
          const charsResponse = await fetch('/api/admin/characters');
          if (charsResponse.ok) {
            const chars = await charsResponse.json();
            totalCharacters = Array.isArray(chars) ? chars.length : 0;
          }
        } catch (e) {
          console.error('Error loading characters:', e);
        }

        // Get pending payouts (affiliates with pending rewards)
        const { data: referrals } = await adminSupabase
          .from('referrals')
          .select('id')
          .eq('status', 'converted');
        const pendingPayouts = referrals?.length || 0;

        // Get total gems in circulation
        const { data: profiles } = await adminSupabase
          .from('profiles')
          .select('gem_balance');
        const totalCredits = profiles?.reduce((sum, p) => sum + (p.gem_balance || 0), 0) || 0;

        setStats({
          totalUsers,
          totalCharacters,
          pendingPayouts,
          totalCredits,
        });
      } catch (error) {
        console.error('Error loading stats:', error);
        // Set defaults on error
        setStats({
          totalUsers: 0,
          totalCharacters: 0,
          pendingPayouts: 0,
          totalCredits: 0,
        });
      }
    };

    loadData();
  }, [router]);

  return (
    <div className="flex-1">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Command Center</h1>
            <span className="text-sm text-slate-400">{user?.email}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/dashboard/users" className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-blue-600/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total Users</p>
                <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </Link>

          <Link href="/dashboard/characters" className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-blue-600/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Characters</p>
                <p className="text-2xl font-bold text-white">{stats.totalCharacters}</p>
              </div>
              <Sparkles className="h-8 w-8 text-blue-600" />
            </div>
          </Link>

          <Link href="/dashboard/affiliates" className="bg-slate-900 border border-slate-800 rounded-lg p-6 hover:border-blue-600/50 transition">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Pending Payouts</p>
                <p className="text-2xl font-bold text-white">${stats.pendingPayouts}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </Link>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 mb-1">Total Credits</p>
                <p className="text-2xl font-bold text-white">{stats.totalCredits}</p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/dashboard/characters/new"
              className="px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition text-center"
            >
              Create Character
            </Link>
            <Link
              href="/dashboard/users"
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition text-center"
            >
              Manage Users
            </Link>
            <Link
              href="/dashboard/credits"
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition text-center"
            >
              Grant Credits
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
