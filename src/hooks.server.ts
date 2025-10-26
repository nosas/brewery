import { createSupabaseServerClient } from '$lib/supabase.server';
import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  // Create Supabase client
  const supabase = createSupabaseServerClient(event);

  // Get session
  const {
    data: { session }
  } = await supabase.auth.getSession();

  // Store session in locals for easy access
  event.locals.session = session;
  event.locals.supabase = supabase;

  // Public routes that don't require authentication
  const publicRoutes = ['/login', '/auth/callback'];
  const isPublicRoute = publicRoutes.some((route) => event.url.pathname.startsWith(route));

  // If not authenticated and not on a public route, redirect to login
  if (!session && !isPublicRoute) {
    throw redirect(303, '/login');
  }

  // If authenticated and on login page, redirect to home
  if (session && event.url.pathname === '/login') {
    throw redirect(303, '/');
  }

  return resolve(event, {
    filterSerializedResponseHeaders(name) {
      return name === 'content-range';
    }
  });
};
