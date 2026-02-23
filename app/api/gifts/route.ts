import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const GIFTS = {
  rose: { name: 'Red Rose', gems: 5, emoji: '🌹' },
  champagne: { name: 'Champagne', gems: 15, emoji: '🍾' },
  diamond: { name: 'Diamond', gems: 50, emoji: '💎' },
  lingerie: { name: 'Lingerie Set', gems: 100, emoji: '👙' },
  trip: { name: 'Weekend Getaway', gems: 250, emoji: '✈️' },
} as const;

export type GiftType = keyof typeof GIFTS;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { giftType, characterId } = await req.json();

    if (!giftType || !(giftType in GIFTS)) {
      return NextResponse.json({ error: 'Invalid gift type' }, { status: 400 });
    }
    if (!characterId) {
      return NextResponse.json({ error: 'Character ID required' }, { status: 400 });
    }

    const gift = GIFTS[giftType as GiftType];

    // Check gem balance
    const { data: profile } = await supabase
      .from('profiles')
      .select('gem_balance')
      .eq('user_id', user.id)
      .single();

    const balance = profile?.gem_balance || 0;
    if (balance < gift.gems) {
      return NextResponse.json({ 
        error: 'Insufficient gems',
        required: gift.gems,
        current: balance,
      }, { status: 402 });
    }

    // Deduct gems
    const { error: deductError } = await supabase.rpc('deduct_gems', {
      p_user_id: user.id,
      p_amount: gift.gems,
    });
    if (deductError) throw deductError;

    // Record gem transaction
    await supabase.from('gem_transactions').insert({
      user_id: user.id,
      amount: -gift.gems,
      type: 'usage',
      description: `Sent ${gift.name} to character`,
      metadata: { character_id: characterId, gift_type: giftType },
    });

    // Record gift
    await supabase.from('character_gifts').insert({
      user_id: user.id,
      character_id: characterId,
      gift_type: giftType,
      gems_spent: gift.gems,
    });

    return NextResponse.json({
      success: true,
      gift: {
        type: giftType,
        name: gift.name,
        emoji: gift.emoji,
        gemsSpent: gift.gems,
      },
      newBalance: balance - gift.gems,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// GET available gifts
export async function GET() {
  return NextResponse.json({
    gifts: Object.entries(GIFTS).map(([id, gift]) => ({
      id,
      ...gift,
    })),
  });
}
