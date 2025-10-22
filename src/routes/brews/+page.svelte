<script lang="ts">
	import BrewCard from '$lib/components/BrewCard.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	// Separate drafts from completed brews
	const drafts = data.brews.filter((b: any) => b.is_draft);
	const completed = data.brews.filter((b: any) => !b.is_draft);
</script>

<svelte:head>
	<title>Brew History - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-4xl">
	<div class="flex items-center justify-between mb-6">
		<h1 class="text-2xl font-bold text-gray-900">Brew History</h1>
		<a
			href="/brews/new"
			class="btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
		>
			New Brew
		</a>
	</div>

	{#if data.error}
		<div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
			{data.error}
		</div>
	{:else if data.brews.length === 0}
		<div class="text-center py-12">
			<svg
				class="mx-auto h-12 w-12 text-gray-400"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
				/>
			</svg>
			<h3 class="mt-2 text-sm font-medium text-gray-900">No brews yet</h3>
			<p class="mt-1 text-sm text-gray-500">
				Get started by logging your first pourover brew.
			</p>
			<div class="mt-6">
				<a
					href="/brews/new"
					class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
				>
					Log First Brew
				</a>
			</div>
		</div>
	{:else}
		<!-- Draft Brews Section -->
		{#if drafts.length > 0}
			<div class="mb-8">
				<h2 class="text-lg font-semibold text-gray-900 mb-4">
					Draft Brews ({drafts.length})
				</h2>
				<p class="text-sm text-gray-600 mb-4">
					Complete these brews by adding ratings and tasting notes.
				</p>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each drafts as brew (brew.id)}
						<BrewCard {brew} />
					{/each}
				</div>
			</div>
		{/if}

		<!-- Completed Brews Section -->
		{#if completed.length > 0}
			<div>
				<h2 class="text-lg font-semibold text-gray-900 mb-4">
					Completed Brews ({completed.length})
				</h2>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each completed as brew (brew.id)}
						<BrewCard {brew} />
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>
