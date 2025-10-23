import { error, fail, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabase';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const { data: brew, error: fetchError } = await supabase
		.from('brews')
		.select('*, beans(id, name, origin, roast_level), templates(id, name)')
		.eq('id', params.id)
		.single();

	if (fetchError || !brew) {
		throw error(404, 'Brew not found');
	}

	return {
		brew: brew as any
	};
};

export const actions: Actions = {
	update: async ({ request, params }) => {
		const formData = await request.formData();

		const grind_setting = formData.get('grind_setting')?.toString().trim();
		const coffee_weight_grams = formData.get('coffee_weight_grams')?.toString();
		const water_weight_grams = formData.get('water_weight_grams')?.toString();
		const blend_details = formData.get('blend_details')?.toString().trim() || null;
		const total_brew_time_seconds = formData.get('total_brew_time_seconds')?.toString();
		const bloom_time_seconds = formData.get('bloom_time_seconds')?.toString();
		const is_experiment = formData.get('is_experiment') === 'on';
		const experiment_name = formData.get('experiment_name')?.toString().trim() || null;
		const experiment_variables = formData.get('experiment_variables')?.toString().trim() || null;
		const rating_sweetness = formData.get('rating_sweetness')?.toString();
		const rating_acidity = formData.get('rating_acidity')?.toString();
		const rating_body = formData.get('rating_body')?.toString();
		const rating_aftertaste = formData.get('rating_aftertaste')?.toString();
		const notes = formData.get('notes')?.toString().trim() || null;

		// Validate required fields
		if (!grind_setting || !coffee_weight_grams || !water_weight_grams) {
			return fail(400, {
				error: 'Grind setting, coffee weight, and water weight are required'
			});
		}

		// Parse values
		const updateData: any = {
			grind_setting,
			coffee_weight_grams: parseFloat(coffee_weight_grams),
			water_weight_grams: parseFloat(water_weight_grams),
			blend_details,
			total_brew_time_seconds: total_brew_time_seconds ? parseInt(total_brew_time_seconds) : null,
			bloom_time_seconds: bloom_time_seconds ? parseInt(bloom_time_seconds) : null,
			is_experiment,
			experiment_name,
			experiment_variables,
			rating_sweetness: rating_sweetness ? parseInt(rating_sweetness) : null,
			rating_acidity: rating_acidity ? parseInt(rating_acidity) : null,
			rating_body: rating_body ? parseInt(rating_body) : null,
			rating_aftertaste: rating_aftertaste ? parseInt(rating_aftertaste) : null,
			notes
		};

		const { error: updateError } = await (supabase
			.from('brews')
			.update(updateData)
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error updating brew:', updateError);
			return fail(500, {
				error: 'Failed to update brew. Please try again.'
			});
		}

		return { success: true };
	},

	complete: async ({ params }) => {
		// Mark brew as complete (remove draft status)
		const { error: updateError } = await (supabase
			.from('brews')
			.update({ is_draft: false })
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error completing brew:', updateError);
			return fail(500, {
				error: 'Failed to complete brew. Please try again.'
			});
		}

		// Redirect to home
		throw redirect(303, '/');
	},

	markDraft: async ({ params }) => {
		// Mark brew back as draft
		const { error: updateError } = await (supabase
			.from('brews')
			.update({ is_draft: true })
			.eq('id', params.id) as any);

		if (updateError) {
			console.error('Error marking as draft:', updateError);
			return fail(500, {
				error: 'Failed to mark as draft. Please try again.'
			});
		}

		return { success: true };
	},

	saveAsTemplate: async ({ request, params }) => {
		const formData = await request.formData();
		const templateName = formData.get('template_name')?.toString().trim();

		if (!templateName) {
			return fail(400, { error: 'Template name is required' });
		}

		// Get the brew to copy parameters from
		const { data: brew } = await supabase
			.from('brews')
			.select('*')
			.eq('id', params.id)
			.single();

		if (!brew) {
			return fail(404, { error: 'Brew not found' });
		}

		// Create template from brew parameters
		const { error: insertError } = await (supabase
			.from('templates')
			.insert({
				name: templateName,
				bean_id: brew.bean_id,
				grind_setting: brew.grind_setting,
				coffee_weight_grams: brew.coffee_weight_grams,
				water_weight_grams: brew.water_weight_grams,
				bloom_time_seconds: brew.bloom_time_seconds,
				notes: brew.notes
			}) as any);

		if (insertError) {
			console.error('Error creating template:', insertError);
			return fail(500, { error: 'Failed to create template. Please try again.' });
		}

		return { success: true, templateCreated: true };
	}
};
