// API route for redeeming promo codes
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Promo code is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check promo code validity
    const adminSupabase = createAdminClient();
    const { data: promoCode, error: promoError } = await adminSupabase
      .from('promo_codes')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (promoError || !promoCode) {
      return NextResponse.json(
        { error: 'Invalid or inactive promo code' },
        { status: 404 }
      );
    }

    // Check if expired
    if (promoCode.expires_at && new Date(promoCode.expires_at) < new Date()) {
      return NextResponse.json(
        { error: 'Promo code has expired' },
        { status: 400 }
      );
    }

    // Check if max uses reached
    if (promoCode.max_uses && promoCode.used_count >= promoCode.max_uses) {
      return NextResponse.json(
        { error: 'Promo code has reached maximum uses' },
        { status: 400 }
      );
    }

    // Check if user has already redeemed this code
    const { data: existingRedemption } = await adminSupabase
      .from('promo_code_redemptions')
      .select('id')
      .eq('promo_code_id', promoCode.id)
      .eq('user_id', user.id)
      .single();

    if (existingRedemption) {
      return NextResponse.json(
        { error: 'You have already redeemed this promo code' },
        { status: 400 }
      );
    }

    // Redeem the code
    // 1. Add gems to user
    const { error: addGemsError } = await adminSupabase.rpc('add_gems', {
      p_user_id: user.id,
      p_amount: promoCode.reward_amount,
      p_type: 'reward',
      p_provider_id: null,
      p_description: `Promo code: ${promoCode.code}`,
      p_metadata: {
        promo_code_id: promoCode.id,
        promo_code: promoCode.code,
      }
    });

    if (addGemsError) {
      console.error('Error adding gems:', addGemsError);
      return NextResponse.json(
        { error: 'Failed to redeem promo code' },
        { status: 500 }
      );
    }

    // 2. Increment used count
    await adminSupabase
      .from('promo_codes')
      .update({ used_count: promoCode.used_count + 1 })
      .eq('id', promoCode.id);

    // 3. Record redemption
    await adminSupabase
      .from('promo_code_redemptions')
      .insert({
        promo_code_id: promoCode.id,
        user_id: user.id,
      });

    return NextResponse.json({
      success: true,
      reward_amount: promoCode.reward_amount,
      message: `Successfully redeemed ${promoCode.reward_amount} gems!`,
    });
  } catch (error: any) {
    console.error('Error redeeming promo code:', error);
    return NextResponse.json(
      { error: 'Failed to redeem promo code', details: error.message },
      { status: 500 }
    );
  }
}
