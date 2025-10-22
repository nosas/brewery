import { error } from '@sveltejs/kit';
import { supabase } from '$lib/supabase';
import type { PageServerLoad } from './$types';
import type { Bean } from '$lib/types/database';

export const load: PageServerLoad = async ({ params }) => {
	const { data: bean, error: fetchError } = await supabase
		.from('beans')
		.select('*')
		.eq('id', params.id)
		.single();

	if (fetchError || !bean) {
		throw error(404, 'Bean not found');
	}

	return {
		bean: bean as Bean
	};
};
