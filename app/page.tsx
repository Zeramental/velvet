import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ vibe?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const params = await searchParams;
  const vibe = params.vibe;

  // If user is authenticated, redirect to dashboard
  if (user) {
    redirect('/dashboard');
  }

  // If user is not authenticated, redirect to login (preserve vibe param for onboarding funnel)
  const loginUrl = vibe ? `/login?vibe=${encodeURIComponent(vibe)}` : '/login';
  redirect(loginUrl);
}
