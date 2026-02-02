"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LoginCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const supabase = createClient();
        
        // First, check for session (this will trigger code exchange if magic link code is in URL)
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        console.log("Session check:", { session: !!session, error: sessionError });
        
        if (sessionError) {
          console.error("Session error:", sessionError);
          router.push("/login?error=auth_failed");
          return;
        }

        if (!session) {
          console.error("No session found after callback");
          router.push("/login?error=auth_failed");
          return;
        }

        // Get the user from the session
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
          console.error("User error:", userError);
          router.push("/login?error=auth_failed");
          return;
        }

        console.log("User authenticated:", user.id);

        // Verify admin role - try querying without .single() first to debug
        let profile: any = null;
        let profileError: any = null;
        
        // First, try to get the profile using user_id (as per migration schema)
        // If that fails, try using id (some Supabase setups use id as the primary key)
        let { data: profiles, error: profilesError } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id);
        
        // If user_id doesn't exist, try id instead (some schemas use id as PK)
        if (profilesError && profilesError.message?.includes("user_id does not exist")) {
          console.log("user_id column not found, trying id instead...");
          const result = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id);
          profiles = result.data;
          profilesError = result.error;
        }

        console.log("Profiles query (without single):", { 
          profiles, 
          count: profiles?.length,
          error: profilesError,
          errorCode: profilesError?.code,
          errorMessage: profilesError?.message,
          userId: user.id
        });

        if (profilesError) {
          console.error("Full profiles error:", JSON.stringify(profilesError, null, 2));
          profileError = profilesError;
        } else if (profiles && profiles.length > 0) {
          profile = profiles[0];
          console.log("Profile found:", profile);
        } else {
          console.error("No profile found for user");
          router.push("/login?error=unauthorized&reason=no_profile");
          return;
        }

        if (profileError) {
          // Check if it's a "not found" error (PGRST116) or a real error
          if (profileError.code === 'PGRST116' || profileError.message?.includes('No rows') || profileError.message?.includes('No rows returned')) {
            console.error("No profile found for user. Profile must be created first.");
            router.push("/login?error=unauthorized&reason=no_profile");
            return;
          }
          console.error("Profile error:", profileError);
          router.push("/login?error=unauthorized&reason=query_failed");
          return;
        }

        if (!profile) {
          console.error("No profile found for user");
          router.push("/login?error=unauthorized&reason=no_profile");
          return;
        }

        console.log("Profile role check:", { 
          role: profile.role, 
          roleType: typeof profile.role,
          hasRole: !!profile.role,
          isAdmin: profile.role === "admin"
        });

        if (!profile.role || profile.role !== "admin") {
          console.error("User is not an admin, role:", profile.role || "undefined", "type:", typeof profile.role);
          router.push("/login?error=unauthorized&reason=not_admin");
          return;
        }

        console.log("Admin verified, redirecting to dashboard");
        // Redirect to dashboard
        router.push("/dashboard");
      } catch (error) {
        console.error("Callback error:", error);
        router.push("/login?error=auth_failed");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-slate-400">Verifying access...</p>
      </div>
    </div>
  );
}
