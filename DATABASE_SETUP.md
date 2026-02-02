# Database Setup Guide

This guide explains how to set up persistent data storage for the Velvet app using Supabase.

## Overview

The Velvet app now stores all user data in a Supabase database:
- **Chats**: All conversations with characters and Rizz Coach
- **Profile Data**: User profile, preferences, appearance settings, notification settings
- **Data Persistence**: All data persists until explicitly deleted by the user

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your project URL and anon key
3. Add them to your `.env.local` file:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 2. Run Database Migration

1. Open your Supabase project dashboard
2. Go to the SQL Editor
3. Copy and paste the contents of `supabase-migration.sql`
4. Run the migration

This will create:
- `chats` table: Stores all chat conversations
- `profiles` table: Stores user profile and settings
- Row Level Security (RLS) policies: Ensures users can only access their own data
- Indexes: For optimal query performance

### 3. Verify Tables

After running the migration, verify the tables exist:
- Go to Table Editor in Supabase dashboard
- You should see `chats` and `profiles` tables

## How It Works

### Chat Storage

- **When a chat is created**: Automatically saved to database
- **When messages are added**: Chat is updated in database
- **When a chat is deleted**: Removed from database (and localStorage)
- **Fallback**: If database is unavailable, falls back to localStorage

### Profile Storage

- **Profile Settings**: Saved to database when changed
- **Appearance Settings**: Saved to database when changed
- **Notification Settings**: Saved to database when changed
- **Fallback**: Loads from localStorage if database unavailable

### Account Deletion

When a user deletes their account:
1. All chats are deleted from database
2. Profile is deleted from database
3. User account is soft-deleted (marked with `deleted_at`)
4. Local storage is cleared
5. User is signed out

## Data Structure

### Chats Table
```sql
- id: TEXT (primary key)
- user_id: UUID (foreign key to auth.users)
- type: TEXT ('character' | 'rizz-coach')
- character_id: TEXT (optional)
- messages: JSONB (array of messages)
- images: JSONB (object of image URLs)
- context: JSONB (memory context)
- intimacy_level: INTEGER
- message_count: INTEGER
- last_updated: TIMESTAMPTZ
- created_at: TIMESTAMPTZ
```

### Profiles Table
```sql
- user_id: UUID (primary key, foreign key to auth.users)
- display_name: TEXT
- roleplay_name: TEXT
- bio: TEXT
- avatar_url: TEXT
- sexual_preferences: TEXT[]
- custom_preference: TEXT
- appearance_settings: JSONB
- notification_settings: JSONB
- updated_at: TIMESTAMPTZ
- created_at: TIMESTAMPTZ
```

## Security

- **Row Level Security (RLS)**: Enabled on all tables
- **Policies**: Users can only access their own data
- **Cascade Delete**: When a user is deleted, all their data is automatically removed

## Troubleshooting

### Data not saving?
- Check Supabase connection in browser console
- Verify environment variables are set correctly
- Check RLS policies are enabled

### Can't access data?
- Verify user is authenticated
- Check RLS policies allow access
- Check database connection

### Migration errors?
- Ensure UUID extension is enabled
- Check for existing tables (may need to drop first)
- Verify you have proper permissions

## Files Modified

- `app/lib/db-storage.ts`: Database storage functions
- `app/lib/storage.ts`: Updated to use database with localStorage fallback
- `app/character/[id]/page.tsx`: Saves chats to database
- `app/rizz-coach/page.tsx`: Saves chats to database
- `app/settings/profile/page.tsx`: Saves profile to database
- `app/settings/appearance/page.tsx`: Saves appearance settings to database
- `app/settings/notifications/page.tsx`: Saves notification settings to database

## Next Steps

1. Run the migration in your Supabase project
2. Test creating a chat and verify it appears in the database
3. Test updating profile settings and verify they're saved
4. Test account deletion and verify all data is removed
