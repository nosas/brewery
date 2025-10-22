import { fail, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabase';
import type { Actions } from './$types';
import type { BeanInsert } from '$lib/types/database';

export const actions: Actions = {
	default: async ({ request }) => {
		const formData = await request.formData();

		const name = formData.get('name')?.toString().trim();
		const origin = formData.get('origin')?.toString().trim() || null;
		const roast_level = formData.get('roast_level')?.toString() || null;
		const roaster = formData.get('roaster')?.toString().trim() || null;
		const roast_date = formData.get('roast_date')?.toString() || null;
		const purchase_date = formData.get('purchase_date')?.toString() || null;
		const blend_composition = formData.get('blend_composition')?.toString().trim() || null;
		const notes = formData.get('notes')?.toString().trim() || null;

		// Validate required fields
		if (!name) {
			return fail(400, {
				error: 'Bean name is required',
				name,
				origin,
				roast_level,
				roaster,
				blend_composition,
				notes
			});
		}

		// Insert bean to database
		const beanData: BeanInsert = {
			name,
			origin,
			roast_level: roast_level as 'light' | 'medium' | 'dark' | null,
			roaster,
			roast_date,
			purchase_date,
			blend_composition,
			notes
		};

		const { data: bean, error } = await (supabase
			.from('beans')
			.insert(beanData)
			.select()
			.single() as any);

		if (error) {
			console.error('Error creating bean:', error);
			return fail(500, {
				error: 'Failed to create bean. Please try again.',
				name,
				origin,
				roast_level,
				roaster,
				blend_composition,
				notes
			});
		}

		// Redirect to beans list on success
		throw redirect(303, '/beans');
	}
};
