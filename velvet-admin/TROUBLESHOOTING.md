# Troubleshooting Guide

## Environment Variables Not Loading

If you see the error: "Your project's URL and Key are required to create a Supabase client!"

### Solution:

1. **Restart the Dev Server**
   - Stop the current dev server (Ctrl+C)
   - Start it again: `npm run dev`
   - Next.js only loads `.env.local` on startup

2. **Verify .env.local File**
   - Make sure `.env.local` is in the `velvet-admin` directory (not the parent VELVET directory)
   - Check that it contains all three variables:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`

3. **Check File Format**
   - No quotes around values
   - No spaces around `=`
   - One variable per line

4. **Clear Next.js Cache**
   ```bash
   rm -rf .next
   npm run dev
   ```

## Common Issues

### Middleware Errors
- If middleware fails, you'll be redirected to `/login?error=config`
- Check browser console and terminal for detailed error messages

### Admin Access Denied
- Make sure you've run the `admin-role-migration.sql`
- Verify your user has `role = 'admin'` in the profiles table

### Database Connection Issues
- Verify Supabase project is active
- Check that RLS policies are set up correctly
- Ensure service role key has proper permissions
