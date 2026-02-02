# Velvet Admin Console

Standalone administrative panel for the Velvet AI Companion App.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```
   The admin console will run on `http://localhost:3001`

## Authentication

- **No Sign Up**: Admins must be manually promoted in the database
- **Magic Link**: Only @velvet.ai and @velvet.com emails are allowed
- **Role Check**: Middleware verifies `role: 'admin'` in the profiles table

## Promoting an Admin

To promote a user to admin, run this SQL in Supabase:

```sql
UPDATE profiles
SET role = 'admin'
WHERE user_id = 'user-uuid-here';
```

## Features

- **Character Manager**: CRUD interface for AI characters
- **User Oversight**: View and manage all users
- **Affiliate Approvals**: Review and approve affiliate payouts
- **Credit Granting**: Manually grant credits to users

## Design

Uses a blue/slate theme to distinguish from the main purple Velvet app.
