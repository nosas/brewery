import { error, fail } from '@sveltejs/kit';
import { supabase } from '$lib/supabase';
import type { PageServerLoad, Actions } from './$types';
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

export const actions: Actions = {
	update: async ({ request, params }) => {
		const formData = await request.formData();

		const name = formData.get('name')?.toString().trim();
		const origin = formData.get('origin')?.toString().trim() || null;
		const roast_level = formData.get('roast_level')?.toString() || null;
		const roaster = formData.get('roaster')?.toString().trim() || null;
		const roast_date = formData.get('roast_date')?.toString() || null;
		const purchase_date = formData.get('purchase_date')?.toString() || null;
		const blend_composition = formData.get('blend_composition')?.toString().trim() || null;
		const notes = formData.get('notes')?.toString().trim() || null;

		if (!name) {
			return fail(400, { error: 'Bean name is required' });
		}

		const { error: updateError } = await (supabase
			.from('beans')
			.update({
				name,
				origin,
				roast_level: roast_level as 'light' | 'medium' | 'dark' | null,
				roaster,
				roast_date,
				purchase_date,
				blend_composition,
				notes
			})
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error updating bean:', updateError);
			return fail(500, { error: 'Failed to update bean. Please try again.' });
		}

		return { success: true };
	},

	archive: async ({ params }) => {
		const { error: updateError } = await (supabase
			.from('beans')
			.update({ is_archived: true })
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error archiving bean:', updateError);
			return fail(500, { error: 'Failed to archive bean. Please try again.' });
		}

		return { success: true, archived: true };
	},

	unarchive: async ({ params }) => {
		const { error: updateError } = await (supabase
			.from('beans')
			.update({ is_archived: false })
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error unarchiving bean:', updateError);
			return fail(500, { error: 'Failed to unarchive bean. Please try again.' });
		}

		return { success: true, unarchived: true };
	}
};
