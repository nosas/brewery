import { supabase } from '$lib/supabase';
import type { PageServerLoad } from './$types';
import type { Bean } from '$lib/types/database';

export const load: PageServerLoad = async () => {
	// Load all active (non-archived) beans
	const { data: beans, error } = await supabase
		.from('beans')
		.select('*')
		.eq('is_archived', false)
		.order('created_at', { ascending: false });

	if (error) {
		console.error('Error loading beans:', error);
		return {
			beans: [] as Bean[],
			error: 'Failed to load beans'
		};
	}

	return {
		beans: (beans as Bean[]) || []
	};
};
