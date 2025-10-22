import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

// Create Supabase client
// This client works in both browser and server contexts
// Environment variables automatically switch between local and production
// Note: Not using generic Database type to avoid TypeScript inference issues
// Types are manually asserted in component/route files
export const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
