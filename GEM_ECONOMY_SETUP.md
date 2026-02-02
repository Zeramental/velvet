# Velvet Gems Token Economy - Implementation Summary

## ✅ Completed Implementation

### 1. Database Schema
- **Migration file**: `gem-economy-migration.sql`
- Added `gem_balance` column to `profiles` table (default: 10 gems)
- Created `gem_transactions` table for tracking all gem operations
- Created database functions: `deduct_gems()` and `add_gems()` for atomic operations

### 2. Chat API Integration
- **File**: `app/api/chat/route.ts`
- Added gem balance check before processing requests
- Deducts 1 gem per chat message
- Deducts 5 gems per image generation
- Returns `402 Payment Required` error with details if insufficient gems

### 3. Payment Integration
- **Purchase API**: `app/api/gems/purchase/route.ts`
  - Creates Stripe Checkout sessions
  - Products: Pouch (100 gems/$9.99), Chest (500 gems/$39.99), Vault (1500 gems/$99.99)
- **Webhook Handler**: `app/api/gems/webhook/route.ts`
  - Processes Stripe webhook events
  - Credits gems automatically after successful payment

### 4. UI Components
- **Gem Balance Component**: `app/components/gem-balance.tsx`
  - Displays current gem balance in sidebar
  - Opens top-up modal on click
- **Top-Up Modal**: `app/components/top-up-modal.tsx`
  - Shows all three gem packages
  - Handles Stripe checkout redirect
- **Billing Page**: Updated `app/settings/billing/page.tsx`
  - Shows gem balance card
  - Integrated top-up modal

### 5. Utility Functions
- **Gem Utilities**: `app/lib/gems.ts`
  - `getGemBalance()` - Get user's current balance
  - `hasSufficientGems()` - Check if user has enough gems
  - `deductGems()` - Deduct gems for usage
  - `addGems()` - Add gems (purchases/rewards)
  - `getGemTransactions()` - Get transaction history

## 🔧 Setup Instructions

### 1. Run Database Migration
Execute the SQL in `gem-economy-migration.sql` in your Supabase SQL Editor:
```sql
-- This will:
-- 1. Add gem_balance column to profiles
-- 2. Create gem_transactions table
-- 3. Create helper functions for atomic operations
```

### 2. Install Stripe Package
```bash
npm install stripe
```

### 3. Configure Environment Variables
Add to your `.env.local`:
```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_... # Your Stripe secret key
STRIPE_WEBHOOK_SECRET=whsec_... # Your Stripe webhook secret (get from Stripe Dashboard)
```

### 4. Set Up Stripe Webhook
1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://yourdomain.com/api/gems/webhook`
3. Select event: `checkout.session.completed`
4. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

### 5. Test the Flow
1. **Check Balance**: Gem balance should appear in sidebar
2. **Send Message**: Should deduct 1 gem (check console logs)
3. **Generate Image**: Should deduct 5 gems
4. **Purchase Gems**: Click "Top Up" → Select package → Complete Stripe checkout
5. **Verify**: Gems should be credited automatically via webhook

## 📊 Gem Economy Details

### Pricing
- **Pouch**: 100 gems for $9.99 ($0.10/gem)
- **Chest**: 500 gems for $39.99 ($0.08/gem) - Best Value
- **Vault**: 1500 gems for $99.99 ($0.067/gem)

### Costs
- **Chat Message**: 1 gem
- **Image Generation**: 5 gems

### Error Handling
- Insufficient gems returns `402 Payment Required` with error code `INSUFFICIENT_GEMS`
- Frontend should handle this and show "Out of Gems" modal (to be implemented)

## 🚀 Next Steps (Optional Enhancements)

1. **Out of Gems Modal**: Create a modal that appears when user runs out of gems
2. **Transaction History**: Add a page to view gem transaction history
3. **Gem Rewards**: Implement referral rewards or daily bonuses
4. **Subscription Integration**: Allow subscription users to get free gems monthly
5. **Low Balance Warning**: Show warning when balance drops below threshold

## 🔍 Testing Checklist

- [ ] Run database migration
- [ ] Install Stripe package
- [ ] Configure environment variables
- [ ] Set up Stripe webhook
- [ ] Test gem balance display
- [ ] Test message deduction (1 gem)
- [ ] Test image generation deduction (5 gems)
- [ ] Test insufficient gems error
- [ ] Test gem purchase flow
- [ ] Verify webhook credits gems correctly

## 📝 Notes

- All gem operations are atomic (using database functions)
- Gem balance is checked before processing, deducted after success
- Webhook uses admin client to bypass RLS for crediting gems
- Default starting balance: 10 gems (set in migration)
- Transaction history is automatically logged for all operations
