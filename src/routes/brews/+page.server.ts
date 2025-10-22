import { supabase } from '$lib/supabase';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	// Load all brews with associated bean and template information
	const { data: brews, error } = await supabase
		.from('brews')
		.select('*, beans(id, name, origin, roast_level), templates(id, name)')
		.order('brew_date', { ascending: false })
		.limit(50);

	if (error) {
		console.error('Error loading brews:', error);
		return {
			brews: [] as any[],
			error: 'Failed to load brews'
		};
	}

	return {
		brews: (brews as any[]) || []
	};
};
