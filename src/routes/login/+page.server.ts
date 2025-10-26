import { redirect, fail } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/supabase.server';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const supabase = createSupabaseServerClient(event);
  const {
    data: { session }
  } = await supabase.auth.getSession();

  // If already logged in, redirect to home
  if (session) {
    throw redirect(303, '/');
  }

  return {};
};

export const actions: Actions = {
  default: async (event) => {
    const supabase = createSupabaseServerClient(event);
    const formData = await event.request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      return fail(400, { error: 'Email and password are required' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('Login error:', error);
      return fail(400, { error: 'Invalid email or password' });
    }

    if (!data.session) {
      return fail(400, { error: 'Login failed' });
    }

    // Successful login - redirect to home
    throw redirect(303, '/');
  }
};
