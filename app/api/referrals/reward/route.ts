import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { NextResponse } from "next/server";

/**
 * This route should be called when a referred user makes their first credit purchase
 * It will reward the referrer with 50 credits
 */
export async function POST(req: Request) {
  try {
    const { referred_user_id } = await req.json();

    if (!referred_user_id) {
      return NextResponse.json(
        { error: "referred_user_id is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const adminSupabase = createAdminClient();

    // Find the referral record
    const { data: referral, error: referralError } = await adminSupabase
      .from("referrals")
      .select("*")
      .eq("referred_user_id", referred_user_id)
      .eq("status", "pending")
      .single();

    if (referralError || !referral) {
      return NextResponse.json(
        { error: "No pending referral found" },
        { status: 404 }
      );
    }

    // Check if already rewarded
    if (referral.status === "rewarded") {
      return NextResponse.json(
        { error: "Referral already rewarded" },
        { status: 400 }
      );
    }

    // Update referral status to converted
    const { error: updateError } = await adminSupabase
      .from("referrals")
      .update({
        status: "converted",
        converted_at: new Date().toISOString(),
      })
      .eq("id", referral.id);

    if (updateError) {
      console.error("Error updating referral status:", updateError);
      return NextResponse.json(
        { error: "Failed to update referral status" },
        { status: 500 }
      );
    }

    // Grant credits to referrer
    // For now, we'll store referral credits in user metadata
    // In production, you might want to integrate with your subscription/credit system
    
    const { data: referrerUser } = await adminSupabase.auth.admin.getUserById(referral.referrer_id);
    
    if (referrerUser?.user) {
      const currentCredits = referrerUser.user.user_metadata?.referral_credits || 0;
      const newCredits = currentCredits + referral.reward_amount;
      
      // Update user metadata with new credit balance
      await adminSupabase.auth.admin.updateUserById(referral.referrer_id, {
        user_metadata: {
          ...referrerUser.user.user_metadata,
          referral_credits: newCredits,
        },
      });
    }
    
    // Mark as rewarded
    const { error: rewardError } = await adminSupabase
      .from("referrals")
      .update({
        status: "rewarded",
        rewarded_at: new Date().toISOString(),
      })
      .eq("id", referral.id);

    if (rewardError) {
      console.error("Error marking referral as rewarded:", rewardError);
      return NextResponse.json(
        { error: "Failed to mark referral as rewarded" },
        { status: 500 }
      );
    }

    // TODO: Send notification to referrer
    // You can use Supabase Edge Functions, Resend, or another email service
    // Example: await sendEmail(referrerEmail, "Referral Reward", "You earned 50 credits!")

    return NextResponse.json({
      success: true,
      message: "Referral reward processed",
      referrer_id: referral.referrer_id,
      reward_amount: referral.reward_amount,
    });
  } catch (error: any) {
    console.error("Error in referral reward:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
