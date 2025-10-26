import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';
import type { Handle } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

// Create a Supabase client for server-side use with proper cookie handling
export const createSupabaseServerClient = (event: RequestEvent) => {
  return createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      get: (key) => event.cookies.get(key),
      set: (key, value, options) => {
        event.cookies.set(key, value, { ...options, path: '/' });
      },
      remove: (key, options) => {
        event.cookies.delete(key, { ...options, path: '/' });
      }
    }
  });
};

// Helper to get user session and role
export const getUserSession = async (event: RequestEvent) => {
  const supabase = createSupabaseServerClient(event);

  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session) {
    return { session: null, user: null, role: null };
  }

  // Get user role
  // Note: This will fail if migration hasn't been run yet (user_roles table doesn't exist)
  // In that case, we'll treat the user as having no role
  const { data: roleData, error: roleError } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', session.user.id)
    .single();

  if (roleError) {
    console.warn('Could not fetch user role (migration may not be run yet):', roleError.message);
  }

  return {
    session,
    user: session.user,
    role: roleData?.role || null
  };
};

// Middleware to require authentication
export const requireAuth: Handle = async ({ event, resolve }) => {
  const { session } = await getUserSession(event);

  if (!session && !event.url.pathname.startsWith('/login') && !event.url.pathname.startsWith('/auth')) {
    return new Response('Redirect', {
      status: 303,
      headers: { Location: '/login' }
    });
  }

  return resolve(event);
};
