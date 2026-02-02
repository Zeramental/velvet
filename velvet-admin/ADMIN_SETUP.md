# Admin Console Setup Guide

## Database Setup

### Add Role Field to Profiles Table

If the `profiles` table doesn't have a `role` column, run this migration:

```sql
-- Add role column to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- Create index for faster role lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
```

### Promote a User to Admin

To promote a user to admin, run this SQL:

```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id = 'user-uuid-here';
```

Or by email:

```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id IN (
  SELECT id FROM auth.users WHERE email = 'admin@velvet.ai'
);
```

## First Time Setup

1. **Create Admin User**
   - Sign up in the main Velvet app with an @velvet.ai or @velvet.com email
   - Note the user's UUID from Supabase Auth
   - Run the promotion SQL above

2. **Access Admin Console**
   - Navigate to `http://localhost:3001` (or your deployed URL)
   - Enter your admin email
   - Check email for magic link
   - Click the magic link to log in

## Security Notes

- **Service Role Key**: Never expose this in client-side code
- **Admin Client**: Only use `createAdminClient()` in server-side API routes
- **Middleware**: All routes except `/login` are protected by admin role check
- **Email Allowlist**: Only @velvet.ai and @velvet.com emails can receive magic links

## API Routes Needed

The admin console expects these API routes (to be implemented):

- `POST /api/characters` - Create character
- `GET /api/characters` - List characters
- `PUT /api/characters/[id]` - Update character
- `DELETE /api/characters/[id]` - Delete character
- `GET /api/users` - List users
- `POST /api/admin/credits` - Grant credits
- `GET /api/affiliates/payouts` - Get pending payouts
- `POST /api/affiliates/payouts/[id]/approve` - Approve payout
- `POST /api/affiliates/payouts/[id]/reject` - Reject payout
