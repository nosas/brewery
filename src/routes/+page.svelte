<svelte:head>
	<title>Home - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-4xl">
	<div class="text-center">
		<h1 class="text-4xl font-bold text-gray-900 mb-4">Welcome to Brewery</h1>
		<p class="text-lg text-gray-600 mb-8">
			Your coffee logging companion for perfecting pourover brews
		</p>

		<div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mt-12">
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

			<div
				class="bg-gray-50 p-6 rounded-lg border border-gray-200 opacity-60 cursor-not-allowed"
			>
				<div class="text-3xl mb-3">📊</div>
				<h2 class="text-lg font-semibold text-gray-500 mb-2">Analytics (Coming Soon)</h2>
				<p class="text-sm text-gray-500">Discover trends and optimize your technique</p>
			</div>
		</div>

		<div class="mt-12">
			<p class="text-sm text-gray-500">
				Phase 1.1 ✅ Bean Management | Phase 1.2 ✅ Template Management
			</p>
		</div>
	</div>
</div>
