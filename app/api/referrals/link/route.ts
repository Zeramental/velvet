import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { user_id, referral_code } = await req.json();

    if (!user_id || !referral_code) {
      return NextResponse.json(
        { error: "user_id and referral_code are required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find the referrer by referral code
    const { data: referrerProfile, error: referrerError } = await supabase
      .from("profiles")
      .select("user_id")
      .eq("referral_code", referral_code)
      .single();

    if (referrerError || !referrerProfile) {
      return NextResponse.json(
        { error: "Invalid referral code" },
        { status: 404 }
      );
    }

    const referrerId = referrerProfile.user_id;

    // Don't allow self-referral
    if (referrerId === user_id) {
      return NextResponse.json(
        { error: "Cannot refer yourself" },
        { status: 400 }
      );
    }

    // Update the new user's profile with referred_by
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ referred_by: referrerId })
      .eq("user_id", user_id);

    if (updateError) {
      console.error("Error updating referred_by:", updateError);
      return NextResponse.json(
        { error: "Failed to link referral" },
        { status: 500 }
      );
    }

    // Create referral record
    const { error: referralError } = await supabase
      .from("referrals")
      .insert({
        referrer_id: referrerId,
        referred_user_id: user_id,
        status: "pending",
        reward_amount: 50,
      });

    if (referralError) {
      console.error("Error creating referral record:", referralError);
      // Don't fail if referral record creation fails, the link is already set
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error in referral linking:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
