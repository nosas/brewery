<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { page } from '$app/stores';
	import { invalidate } from '$app/navigation';
	import { onMount } from 'svelte';
	import type { LayoutData } from './$types';

	let { children, data }: { children: any; data: LayoutData } = $props();

	// Get current path for active link highlighting
	let currentPath = $derived($page.url.pathname);

	// Derive role and user from data
	let role = $derived(data.role);
	let user = $derived(data.user);
	let isAdmin = $derived(role === 'admin');
	let isGuest = $derived(role === 'guest');

	function isActive(path: string): boolean {
		if (path === '/') {
			return currentPath === '/';
		}
		return currentPath.startsWith(path);
	}

	// Setup Supabase auth state listener
	onMount(() => {
		const {
			data: { subscription }
		} = supabase.auth.onAuthStateChange((event, _session) => {
			if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
				invalidate('supabase:auth');
			}
		});

		return () => subscription.unsubscribe();
	});

	// Import supabase client for auth listener
	import { supabase } from '$lib/supabase.client';
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
</svelte:head>

<div class="min-h-screen flex flex-col bg-gray-50">
	<!-- Header Navigation -->
	<header class="bg-white border-b border-gray-200 sticky top-0 z-10">
		<div class="container mx-auto px-4">
			<nav class="flex items-center justify-between h-16">
				<div class="flex items-center gap-3">
					<a href="/" class="text-xl font-bold text-gray-900"> Brewery </a>
					{#if isGuest}
						<span class="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
							Guest
						</span>
					{:else if isAdmin}
						<span class="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">
							Admin
						</span>
					{/if}
				</div>
				<div class="flex items-center gap-4">
					<a
						href="/"
						class="text-sm font-medium transition-colors {isActive('/') && !isActive('/brews')
							? 'text-blue-600'
							: 'text-gray-600 hover:text-gray-900'}"
					>
						Home
					</a>
					<a
						href="/beans"
						class="text-sm font-medium transition-colors {isActive('/beans')
							? 'text-blue-600'
							: 'text-gray-600 hover:text-gray-900'}"
					>
						Beans
					</a>
					<a
						href="/templates"
						class="text-sm font-medium transition-colors {isActive('/templates')
							? 'text-blue-600'
							: 'text-gray-600 hover:text-gray-900'}"
					>
						Templates
					</a>
					<a
						href="/analytics"
						class="text-sm font-medium transition-colors {isActive('/analytics')
							? 'text-blue-600'
							: 'text-gray-600 hover:text-gray-900'}"
					>
						Analytics
					</a>

					{#if isAdmin}
						<a
							href="/brews/new"
							class="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
						>
							New Brew
						</a>
					{/if}

					{#if user}
						<form method="POST" action="/logout" class="inline">
							<button
								type="submit"
								class="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
							>
								Logout
							</button>
						</form>
					{/if}
				</div>
			</nav>
		</div>
	</header>

	<!-- Main Content -->
	<main class="flex-1">
		{@render children?.()}
	</main>

	<!-- Footer -->
	<footer class="bg-white border-t border-gray-200 mt-auto">
		<div class="container mx-auto px-4 py-4">
			<p class="text-sm text-gray-500 text-center">Brewery - Coffee Logging App</p>
		</div>
	</footer>
</div>
