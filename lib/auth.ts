import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const demoEnabled = () =>
  process.env.NODE_ENV === 'development' && process.env.AI_HUB_LOCAL_DEMO === '1';

export async function auth(writable = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (items) => {
        if (writable) for (const { name, value, options } of items) jar.set(name, value, options);
      },
    },
  });
}

export function privileged() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function member(writable = false) {
  const client = await auth(writable);
  if (!client) return null;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data: profile } = await client.from('profiles')
    .select('id,display_name,role').eq('id', user.id).eq('active', true).maybeSingle();
  if (!profile || !['builder', 'admin'].includes(profile.role)) return null;
  return { client, profile, user };
}
