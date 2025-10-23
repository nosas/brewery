<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import { page } from '$app/stores';

	let { children } = $props();

	// Get current path for active link highlighting
	let currentPath = $derived($page.url.pathname);

	function isActive(path: string): boolean {
		if (path === '/') {
			return currentPath === '/';
		}
		return currentPath.startsWith(path);
	}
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
				<a href="/" class="text-xl font-bold text-gray-900"> Brewery </a>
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
					<a
						href="/brews/new"
						class="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
					>
						New Brew
					</a>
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
