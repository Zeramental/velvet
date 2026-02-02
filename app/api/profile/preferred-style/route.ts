// API route to save preferred_style from onboarding funnel
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

const VALID_STYLES = ['anime', 'realistic', 'fantasy'] as const;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { preferred_style } = body;

    if (!preferred_style || !VALID_STYLES.includes(preferred_style)) {
      return NextResponse.json(
        { error: 'Invalid preferred_style. Must be anime, realistic, or fantasy.' },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from('profiles')
      .upsert(
        {
          user_id: user.id,
          preferred_style,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.error('Error saving preferred_style:', error);
      return NextResponse.json(
        { error: 'Failed to save preference' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Preferred style API error:', error);
    return NextResponse.json(
      { error: 'Failed to save preference' },
      { status: 500 }
    );
  }
}
