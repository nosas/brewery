<script lang="ts">
	import { formatDate, formatTime, calculateBrewRatio } from '$lib/utils';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const { template } = data;
</script>

<svelte:head>
	<title>{template.name} - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-3xl">
	<div class="mb-6">
		<a href="/templates" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
			← Back to Templates
		</a>
	</div>

	<div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
		<!-- Header -->
		<div class="mb-6">
			<h1 class="text-3xl font-bold text-gray-900">{template.name}</h1>
			{#if template.beans}
				<p class="text-lg text-gray-600 mt-1">
					Default Bean: <span class="font-medium">{template.beans.name}</span>
				</p>
			{/if}
		</div>

		<!-- Brew Parameters -->
		<div class="space-y-6">
			<div>
				<h2 class="text-lg font-semibold text-gray-900 mb-3">Brew Parameters</h2>
				<dl class="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
					{#if template.grind_setting}
						<div>
							<dt class="text-sm font-medium text-gray-500">Grind Setting</dt>
							<dd class="mt-1 text-sm text-gray-900 font-medium">{template.grind_setting}</dd>
						</div>
					{/if}

					{#if template.coffee_weight_grams}
						<div>
							<dt class="text-sm font-medium text-gray-500">Coffee Weight</dt>
							<dd class="mt-1 text-sm text-gray-900 font-medium">
								{template.coffee_weight_grams}g
							</dd>
						</div>
					{/if}

					{#if template.water_weight_grams}
						<div>
							<dt class="text-sm font-medium text-gray-500">Water Weight</dt>
							<dd class="mt-1 text-sm text-gray-900 font-medium">
								{template.water_weight_grams}g
							</dd>
						</div>
					{/if}

					{#if template.coffee_weight_grams && template.water_weight_grams}
						<div>
							<dt class="text-sm font-medium text-gray-500">Brew Ratio</dt>
							<dd class="mt-1 text-sm text-gray-900 font-medium">
								{calculateBrewRatio(template.coffee_weight_grams, template.water_weight_grams)}
							</dd>
						</div>
					{/if}

					{#if template.bloom_time_seconds}
						<div>
							<dt class="text-sm font-medium text-gray-500">Bloom Time</dt>
							<dd class="mt-1 text-sm text-gray-900 font-medium">
								{formatTime(template.bloom_time_seconds)}
							</dd>
						</div>
					{/if}
				</dl>
			</div>

			<!-- Notes -->
			{#if template.notes}
				<div class="pt-6 border-t border-gray-200">
					<h3 class="text-sm font-medium text-gray-500 mb-2">Notes</h3>
					<p class="text-sm text-gray-900 whitespace-pre-wrap">{template.notes}</p>
				</div>
			{/if}

			<!-- Metadata -->
			<div class="pt-6 border-t border-gray-200">
				<p class="text-xs text-gray-500">
					Created {formatDate(template.created_at)}
					{#if template.updated_at !== template.created_at}
						• Last updated {formatDate(template.updated_at)}
					{/if}
				</p>
			</div>
		</div>

		<!-- Actions -->
		<div class="mt-6 flex gap-3">
			<a
				href="/templates"
				class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
			>
				Back to List
			</a>
			<!-- Edit and Delete buttons will be added later if needed -->
		</div>
	</div>
</div>
