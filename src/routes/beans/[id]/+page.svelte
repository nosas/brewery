<script lang="ts">
	import { formatDate, getRoastLevelColor } from '$lib/utils';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const { bean } = data;
</script>

<svelte:head>
	<title>{bean.name} - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-3xl">
	<div class="mb-6">
		<a href="/beans" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
			← Back to Beans
		</a>
	</div>

	<div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
		<!-- Header -->
		<div class="flex items-start justify-between mb-6">
			<div>
				<h1 class="text-3xl font-bold text-gray-900">{bean.name}</h1>
				{#if bean.origin}
					<p class="text-lg text-gray-600 mt-1">{bean.origin}</p>
				{/if}
			</div>
			{#if bean.roast_level}
				<span
					class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium {getRoastLevelColor(
						bean.roast_level
					)}"
				>
					{bean.roast_level} roast
				</span>
			{/if}
		</div>

		<!-- Details Grid -->
		<dl class="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
			{#if bean.roaster}
				<div>
					<dt class="text-sm font-medium text-gray-500">Roaster</dt>
					<dd class="mt-1 text-sm text-gray-900">{bean.roaster}</dd>
				</div>
			{/if}

			{#if bean.roast_date}
				<div>
					<dt class="text-sm font-medium text-gray-500">Roast Date</dt>
					<dd class="mt-1 text-sm text-gray-900">{formatDate(bean.roast_date)}</dd>
				</div>
			{/if}

			{#if bean.purchase_date}
				<div>
					<dt class="text-sm font-medium text-gray-500">Purchase Date</dt>
					<dd class="mt-1 text-sm text-gray-900">{formatDate(bean.purchase_date)}</dd>
				</div>
			{/if}

			{#if bean.blend_composition}
				<div class="sm:col-span-2">
					<dt class="text-sm font-medium text-gray-500">Blend Composition</dt>
					<dd class="mt-1 text-sm text-gray-900">{bean.blend_composition}</dd>
				</div>
			{/if}
		</dl>

		<!-- Notes -->
		{#if bean.notes}
			<div class="mt-6 pt-6 border-t border-gray-200">
				<h3 class="text-sm font-medium text-gray-500 mb-2">Notes</h3>
				<p class="text-sm text-gray-900 whitespace-pre-wrap">{bean.notes}</p>
			</div>
		{/if}

		<!-- Metadata -->
		<div class="mt-6 pt-6 border-t border-gray-200">
			<p class="text-xs text-gray-500">
				Added {formatDate(bean.created_at)}
			</p>
		</div>

		<!-- Actions -->
		<div class="mt-6 flex gap-3">
			<a
				href="/beans"
				class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
			>
				Back to List
			</a>
			<!-- Edit and Archive buttons will be added in Phase 1.5 -->
		</div>
	</div>
</div>
