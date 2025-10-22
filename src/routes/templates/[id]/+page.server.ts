import { error } from '@sveltejs/kit';
import { supabase } from '$lib/supabase';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const { data: template, error: fetchError } = await supabase
		.from('templates')
		.select('*, beans(id, name, origin, roast_level)')
		.eq('id', params.id)
		.single();

	if (fetchError || !template) {
		throw error(404, 'Template not found');
	}

	return {
		template: template as any
	};
};
