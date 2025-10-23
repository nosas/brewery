<script lang="ts">
	import BrewCard from '$lib/components/BrewCard.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const drafts = data.brews.filter((b: any) => b.is_draft);
	const recentCompleted = data.brews.filter((b: any) => !b.is_draft).slice(0, 4);
</script>

<svelte:head>
	<title>Home - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-4xl">
	<!-- Header -->
	<div class="mb-8">
		<div class="flex items-center justify-between mb-2">
			<h1 class="text-3xl font-bold text-gray-900">Brewery</h1>
			<a
				href="/brews/new"
				class="btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
			>
				New Brew
			</a>
		</div>
		<p class="text-gray-600">Your coffee logging companion</p>
	</div>

	<!-- Draft Brews Alert -->
	{#if drafts.length > 0}
		<div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
			<div class="flex items-start">
				<svg
					class="h-5 w-5 text-yellow-600 mt-0.5"
					fill="currentColor"
					viewBox="0 0 20 20"
				>
					<path
						fill-rule="evenodd"
						d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
						clip-rule="evenodd"
					/>
				</svg>
				<div class="ml-3">
					<h3 class="text-sm font-medium text-yellow-800">
						{drafts.length} draft brew{drafts.length !== 1 ? 's' : ''} awaiting ratings
					</h3>
					<p class="mt-1 text-sm text-yellow-700">
						Tap a draft brew below to add ratings and tasting notes.
					</p>
				</div>
			</div>
		</div>
	{/if}

	<!-- Quick Action Cards -->
	<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
		<a
			href="/brews/new"
			class="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow hover:shadow-lg transition-all"
		>
			<div class="text-3xl mb-2">✨</div>
			<h2 class="text-lg font-semibold mb-1">Log New Brew</h2>
			<p class="text-sm text-blue-100">Quick log parameters in &lt;30 seconds</p>
		</a>

		<div class="grid grid-cols-2 gap-4">
			<a
				href="/beans"
				class="bg-white p-6 rounded-lg shadow border border-gray-200 hover:shadow-md transition-shadow"
			>
				<div class="text-3xl mb-3">☕</div>
				<h2 class="text-lg font-semibold text-gray-900 mb-2">Manage Beans</h2>
				<p class="text-sm text-gray-600">Track your coffee bean inventory and preferences</p>
			</a>

			<a
				href="/templates"
				class="bg-white p-6 rounded-lg shadow border border-gray-200 hover:shadow-md transition-shadow"
			>
				<div class="text-3xl mb-3">📋</div>
				<h2 class="text-lg font-semibold text-gray-900 mb-2">Brew Templates</h2>
				<p class="text-sm text-gray-600">Save and reuse successful brew recipes</p>
			</a>

			<div
				class="bg-gray-50 p-6 rounded-lg border border-gray-200 opacity-60 cursor-not-allowed"
			>
				<div class="text-3xl mb-3">✨</div>
				<h2 class="text-lg font-semibold text-gray-500 mb-2">New Brew (Coming Soon)</h2>
				<p class="text-sm text-gray-500">Log your pourover parameters and ratings</p>
			</div>

			<a
				href="/analytics"
				class="bg-white p-6 rounded-lg shadow border border-gray-200 hover:shadow-md transition-shadow"
			>
				<div class="text-3xl mb-3">📊</div>
				<h2 class="text-lg font-semibold text-gray-900 mb-2">Analytics</h2>
				<p class="text-sm text-gray-600">Discover trends and optimize your technique</p>
			</a>
		</div>
	</div>

	<!-- Recent Brews -->
	{#if data.brews.length > 0}
		<!-- Drafts Section -->
		{#if drafts.length > 0}
			<div class="mb-8">
				<h2 class="text-xl font-semibold text-gray-900 mb-4">
					Draft Brews ({drafts.length})
				</h2>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each drafts as brew (brew.id)}
						<BrewCard {brew} />
					{/each}
				</div>
			</div>
		{/if}

		<!-- Recent Completed -->
		{#if recentCompleted.length > 0}
			<div>
				<div class="flex items-center justify-between mb-4">
					<h2 class="text-xl font-semibold text-gray-900">Recent Brews</h2>
					{#if data.brews.filter((b) => !b.is_draft).length > 4}
						<a href="/brews" class="text-sm text-blue-600 hover:text-blue-800 font-medium">
							View All →
						</a>
					{/if}
				</div>
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					{#each recentCompleted as brew (brew.id)}
						<BrewCard {brew} />
					{/each}
				</div>
			</div>
		{/if}
	{:else}
		<!-- Empty State -->
		<div class="text-center py-12">
			<svg
				class="mx-auto h-16 w-16 text-gray-400"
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
			<h3 class="mt-2 text-lg font-medium text-gray-900">No brews logged yet</h3>
			<p class="mt-1 text-sm text-gray-500">
				Start logging your pourover brews to track and optimize your technique.
			</p>
			<div class="mt-6">
				<a
					href="/brews/new"
					class="inline-flex items-center px-6 py-3 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
				>
					Log Your First Brew
				</a>
			</div>
		</div>
	{/if}
</div>
