"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;

  useEffect(() => {
    const handleInvite = async () => {
      // Set referral code in cookie (valid for 30 days)
      const expires = new Date();
      expires.setTime(expires.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days
      document.cookie = `velvet_referral_code=${code}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;

      // Verify the referral code exists
      const supabase = createClient();
      const { data: profile } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("referral_code", code)
        .single();

      if (profile) {
        // Redirect to signup with referral code in URL as well (backup)
        router.push(`/login?ref=${code}`);
      } else {
        // Invalid code, redirect to login anyway
        router.push("/login");
      }
    };

    if (code) {
      handleInvite();
    } else {
      router.push("/login");
    }
  }, [code, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-zinc-400">Processing invite...</p>
      </div>
    </div>
  );
}
