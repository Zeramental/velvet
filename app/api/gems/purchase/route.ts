// API route for creating gem purchase checkout sessions
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
});

// Gem product definitions
const GEM_PRODUCTS = {
  pouch: {
    gems: 100,
    price: 999, // $9.99 in cents
    name: 'Pouch',
    description: '100 Velvet Gems',
  },
  chest: {
    gems: 500,
    price: 3999, // $39.99 in cents
    name: 'Chest',
    description: '500 Velvet Gems',
  },
  vault: {
    gems: 1500,
    price: 9999, // $99.99 in cents
    name: 'Vault',
    description: '1500 Velvet Gems',
  },
} as const;

type ProductId = keyof typeof GEM_PRODUCTS;

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId } = body;

    if (!productId || !(productId in GEM_PRODUCTS)) {
      return NextResponse.json(
        { error: 'Invalid product ID' },
        { status: 400 }
      );
    }

    const product = GEM_PRODUCTS[productId as ProductId];

    // Check if Stripe is configured
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: 'Stripe is not configured' },
        { status: 500 }
      );
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${product.name} - ${product.description}`,
              description: `${product.gems} Velvet Gems`,
            },
            unit_amount: product.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.nextUrl.origin}/settings/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.nextUrl.origin}/settings/billing?canceled=true`,
      client_reference_id: user.id,
      metadata: {
        user_id: user.id,
        product_id: productId,
        gems: product.gems.toString(),
      },
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session', details: error.message },
      { status: 500 }
    );
  }
}
