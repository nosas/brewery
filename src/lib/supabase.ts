// DEPRECATED: Use supabase.client.ts for browser code and supabase.server.ts for server code
// This file is kept for backwards compatibility with existing code
// New code should import from the appropriate file

import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

// Create Supabase client
// Note: This is the old non-auth version. For auth-aware code, use:
// - Browser: import { supabase } from '$lib/supabase.client'
// - Server: import { createSupabaseServerClient } from '$lib/supabase.server'
export const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);
