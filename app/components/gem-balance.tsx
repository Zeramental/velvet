"use client";

import { useState, useEffect } from "react";
import { Gem, Plus } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { TopUpModal } from "./top-up-modal";

export function GemBalance() {
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadBalance();
    
    // Refresh balance periodically
    const interval = setInterval(loadBalance, 30000); // Every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  async function loadBalance() {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setBalance(null);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('gem_balance')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error loading gem balance:', error);
        setBalance(0);
      } else {
        setBalance(data?.gem_balance ?? 0);
      }
    } catch (error) {
      console.error('Error in loadBalance:', error);
      setBalance(0);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/50 border border-zinc-800">
        <Gem className="h-4 w-4 text-purple-400 animate-pulse" />
        <span className="text-sm text-zinc-400">...</span>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 hover:border-purple-400/50 transition-colors group"
      >
        <Gem className="h-4 w-4 text-purple-400 group-hover:text-purple-300 transition-colors" />
        <span className="text-sm font-medium text-white">
          {balance ?? 0}
        </span>
        <Plus className="h-3 w-3 text-purple-400/70 group-hover:text-purple-300 transition-colors" />
      </button>
      
      <TopUpModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        currentBalance={balance ?? 0}
        onPurchaseComplete={loadBalance}
      />
    </>
  );
}
