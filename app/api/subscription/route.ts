import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

// GET — fetch current subscription (server-side source of truth)
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Use DB function to get effective tier (handles expiry)
    const { data: effectiveTier } = await supabase.rpc('get_effective_tier', { p_user_id: user.id });

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_expires_at, image_generations_used, gem_balance, daily_login_streak, last_login_date, total_messages_sent')
      .eq('user_id', user.id)
      .single();

    return NextResponse.json({
      tier: effectiveTier || profile?.subscription_tier || 'free',
      expiresAt: profile?.subscription_expires_at,
      imageGenerationsUsed: profile?.image_generations_used || 0,
      gemBalance: profile?.gem_balance || 0,
      dailyLoginStreak: profile?.daily_login_streak || 0,
      lastLoginDate: profile?.last_login_date,
      totalMessagesSent: profile?.total_messages_sent || 0,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST — upgrade subscription
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tier, paymentReference } = await req.json();

    if (!tier || !['free', 'gold', 'noir'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
    }

    // Get current tier
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier')
      .eq('user_id', user.id)
      .single();

    const fromTier = profile?.subscription_tier || 'free';

    // Set expiry to 30 days from now for paid tiers
    const expiresAt = tier !== 'free' 
      ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      : null;

    // Update profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        subscription_tier: tier,
        subscription_started_at: tier !== 'free' ? new Date().toISOString() : null,
        subscription_expires_at: expiresAt,
        image_generations_used: 0, // Reset on tier change
        image_generations_reset_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (updateError) throw updateError;

    // Log subscription event
    await supabase.from('subscription_events').insert({
      user_id: user.id,
      event_type: tier === 'free' ? 'downgrade' : 'upgrade',
      from_tier: fromTier,
      to_tier: tier,
      payment_reference: paymentReference || null,
      amount_paid: tier === 'gold' ? 1999 : tier === 'noir' ? 3999 : 0,
      currency: 'USD',
    });

    return NextResponse.json({
      success: true,
      tier,
      expiresAt,
      message: `Subscription updated to ${tier}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
