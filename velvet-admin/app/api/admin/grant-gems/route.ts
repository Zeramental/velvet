// API route to grant gems to a user (admin only)
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, amount, reason } = body;

    if (!email || !amount) {
      return NextResponse.json(
        { error: 'Email and amount are required' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // Find user by email
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
      console.error('Error listing users:', listError);
      return NextResponse.json(
        { error: 'Failed to search users' },
        { status: 500 }
      );
    }

    const user = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Grant gems using the add_gems function
    const { error: grantError } = await supabase.rpc('add_gems', {
      p_user_id: user.id,
      p_amount: parseInt(amount),
      p_type: 'reward',
      p_provider_id: null,
      p_description: reason || 'Admin grant',
      p_metadata: {
        admin_action: true,
        reason: reason,
      }
    });

    if (grantError) {
      console.error('Error granting gems:', grantError);
      return NextResponse.json(
        { error: 'Failed to grant gems', details: grantError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully granted ${amount} gems to ${email}`,
    });
  } catch (error: any) {
    console.error('Error in grant-gems:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
