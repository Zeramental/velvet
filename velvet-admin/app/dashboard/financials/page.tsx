"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Search, Filter, Gem, Download } from "lucide-react";
import Link from "next/link";
import { createAdminClient } from "@/utils/supabase/admin";
import { GrantGemsModal } from "./grant-gems-modal";

type Transaction = {
  id: string;
  user_id: string;
  amount: number;
  type: string;
  provider_id?: string;
  description?: string;
  metadata?: any;
  created_at: string;
  profiles?: {
    display_name?: string;
    email?: string;
  };
};

export default function FinancialsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, [filter]);

  const loadTransactions = async () => {
    try {
      setIsLoading(true);
      const supabase = createAdminClient();
      
      let query = supabase
        .from('gem_transactions')
        .select('*, profiles:user_id(display_name, email)')
        .order('created_at', { ascending: false })
        .limit(100);

      if (filter !== 'all') {
        query = query.eq('type', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((t) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      t.description?.toLowerCase().includes(search) ||
      t.profiles?.email?.toLowerCase().includes(search) ||
      t.profiles?.display_name?.toLowerCase().includes(search) ||
      t.id.toLowerCase().includes(search)
    );
  });

  return (
    <div className="flex-1">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-slate-400 hover:text-white">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <h1 className="text-2xl font-bold text-white">Financial Operations</h1>
            </div>
            <button
              onClick={() => setIsGrantModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
            >
              <Gem className="h-4 w-4" />
              Grant Gems
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="purchase">Purchases</option>
              <option value="usage">Usage</option>
              <option value="reward">Rewards</option>
              <option value="refund">Refunds</option>
            </select>
          </div>
        </div>

        {/* Transactions Table */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-400">Loading transactions...</p>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800 border-b border-slate-700">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">User</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Type</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Description</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-slate-300">Provider ID</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">
                        No transactions found
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="border-b border-slate-800 hover:bg-slate-800/50 transition"
                      >
                        <td className="py-3 px-4 text-sm text-slate-300">
                          {new Date(transaction.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-sm text-white">
                          {transaction.profiles?.display_name || transaction.profiles?.email || 'Unknown'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                            transaction.type === 'purchase' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                            transaction.type === 'usage' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                            transaction.type === 'reward' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          }`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className={`py-3 px-4 text-sm font-medium ${
                          transaction.amount > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {transaction.amount > 0 ? '+' : ''}{transaction.amount} 💎
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-400">
                          {transaction.description || '-'}
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-500 font-mono text-xs">
                          {transaction.provider_id ? transaction.provider_id.substring(0, 20) + '...' : '-'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {isGrantModalOpen && (
        <GrantGemsModal
          onClose={() => setIsGrantModalOpen(false)}
          onSuccess={loadTransactions}
        />
      )}
    </div>
  );
}
