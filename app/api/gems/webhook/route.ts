// Stripe webhook handler for gem purchases
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminClient } from '@/utils/supabase/admin';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: 'Missing signature or webhook secret' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const userId = session.metadata?.user_id;
      const productId = session.metadata?.product_id;
      const gems = parseInt(session.metadata?.gems || '0');

      if (!userId || !productId || !gems) {
        console.error('Missing metadata in checkout session:', { userId, productId, gems });
        return NextResponse.json(
          { error: 'Missing required metadata' },
          { status: 400 }
        );
      }

      // Add gems to user's account using admin client (bypasses RLS)
      const supabase = createAdminClient();
      
      // Call the database function to add gems atomically
      const { data, error } = await supabase.rpc('add_gems', {
        p_user_id: userId,
        p_amount: gems,
        p_type: 'purchase',
        p_provider_id: session.payment_intent as string,
        p_description: `Purchased ${gems} gems via ${productId}`,
        p_metadata: {
          stripe_session_id: session.id,
          product_id: productId,
        }
      });

      if (error) {
        console.error('Failed to add gems:', error);
        return NextResponse.json(
          { error: 'Failed to credit gems', details: error.message },
          { status: 500 }
        );
      }

      console.log(`Successfully credited ${gems} gems to user ${userId}`);
      return NextResponse.json({ received: true, gemsAdded: gems });
    } catch (error: any) {
      console.error('Error processing webhook:', error);
      return NextResponse.json(
        { error: 'Error processing webhook', details: error.message },
        { status: 500 }
      );
    }
  }

  // Return a response to acknowledge receipt of the event
  return NextResponse.json({ received: true });
}
