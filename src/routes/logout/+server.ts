import { redirect } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/supabase.server';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
  const supabase = createSupabaseServerClient(event);
  await supabase.auth.signOut();
  throw redirect(303, '/login');
};
