<script lang="ts">
  import BrewCard from '$lib/components/BrewCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

  // Separate drafts from completed brews
  const drafts = data.brews.filter((b: any) => b.is_draft);
  const completed = data.brews.filter((b: any) => !b.is_draft);

  // Filter UI state
  let showFilters = $state(false);

  // Filter form state
  let searchQuery = $state(data.filters.searchQuery || '');
  let selectedBeans = $state<string[]>(data.filters.beanIds || []);
  let selectedTemplate = $state(data.filters.templateId || '');
  let minRating = $state(data.filters.minRating || '');
  let dateFrom = $state(data.filters.dateFrom || '');
  let dateTo = $state(data.filters.dateTo || '');
  let draftsFilter = $state(data.filters.showDrafts || 'all');
  let experimentsOnly = $state(data.filters.showExperiments || false);

  // Check if any filters are active
  const hasActiveFilters = $derived(
    searchQuery ||
    selectedBeans.length > 0 ||
      selectedTemplate ||
      minRating ||
      dateFrom ||
      dateTo ||
      draftsFilter !== 'all' ||
      experimentsOnly
  );

  // Build filter URL
  function buildFilterUrl(): string {
    const params = new URLSearchParams();

    if (searchQuery) params.set('q', searchQuery);
    if (selectedBeans.length > 0) params.set('beans', selectedBeans.join(','));
    if (selectedTemplate) params.set('template', selectedTemplate);
    if (minRating) params.set('rating', minRating);
    if (dateFrom) params.set('from', dateFrom);
    if (dateTo) params.set('to', dateTo);
    if (draftsFilter !== 'all') params.set('drafts', draftsFilter);
    if (experimentsOnly) params.set('experiments', 'true');

    return `/brews${params.toString() ? '?' + params.toString() : ''}`;
  }

  function toggleBean(beanId: string) {
    if (selectedBeans.includes(beanId)) {
      selectedBeans = selectedBeans.filter((id) => id !== beanId);
    } else {
      selectedBeans = [...selectedBeans, beanId];
    }
  }

  function clearFilters() {
    searchQuery = '';
    selectedBeans = [];
    selectedTemplate = '';
    minRating = '';
    dateFrom = '';
    dateTo = '';
    draftsFilter = 'all';
    experimentsOnly = false;
  }
</script>

<svelte:head>
  <title>Brew History - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-4xl">
  <div class="flex items-center justify-between mb-4">
    <h1 class="text-2xl font-bold text-gray-900">Brew History</h1>
    <a
      href="/brews/new"
      class="btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
    >
      New Brew
    </a>
  </div>

  <!-- Search Box -->
  <div class="mb-4">
    <div class="relative">
      <input
        type="text"
        bind:value={searchQuery}
        placeholder="Search brews (bean name, notes, experiments, blends...)"
        class="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        onkeydown={(e) => {
          if (e.key === 'Enter') {
            window.location.href = buildFilterUrl();
          }
        }}
      />
      <svg
        class="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
      {#if searchQuery}
        <button
          type="button"
          onclick={() => {
            searchQuery = '';
            window.location.href = buildFilterUrl();
          }}
          class="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
        >
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      {/if}
    </div>
  </div>

  <!-- Filter Toggle -->
  <div class="mb-6 flex items-center gap-3">
    <button
      type="button"
      onclick={() => (showFilters = !showFilters)}
      class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
    >
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
        />
      </svg>
      {showFilters ? 'Hide' : 'Show'} Filters
      {#if hasActiveFilters}
        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          Active
        </span>
      {/if}
    </button>

    {#if hasActiveFilters}
      <a
        href="/brews"
        class="text-sm text-gray-600 hover:text-gray-900 underline"
        onclick={() => clearFilters()}
      >
        Clear all filters
      </a>
      <span class="text-sm text-gray-600">
        {data.brews.length} result{data.brews.length !== 1 ? 's' : ''}
      </span>
    {/if}
  </div>

  <!-- Filters Panel -->
  {#if showFilters}
    <div class="bg-white border border-gray-200 rounded-lg p-6 mb-6 space-y-4">
      <h3 class="font-semibold text-gray-900 mb-4">Filter Brews</h3>

      <!-- Beans Filter -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Coffee Beans</label>
        <div class="flex flex-wrap gap-2">
          {#each data.beans as bean}
            <button
              type="button"
              onclick={() => toggleBean(bean.id)}
              class="px-3 py-1.5 text-sm rounded-lg border transition-colors {selectedBeans.includes(
                bean.id
              )
                ? 'bg-blue-100 border-blue-300 text-blue-800 font-medium'
                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}"
            >
              {bean.name}
            </button>
          {/each}
        </div>
      </div>

      <!-- Template Filter -->
      <div>
        <label for="template_filter" class="block text-sm font-medium text-gray-700 mb-2">
          Template
        </label>
        <select
          id="template_filter"
          bind:value={selectedTemplate}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All templates</option>
          {#each data.templates as template}
            <option value={template.id}>{template.name}</option>
          {/each}
        </select>
      </div>

      <!-- Rating Filter -->
      <div>
        <label for="rating_filter" class="block text-sm font-medium text-gray-700 mb-2">
          Minimum Rating
        </label>
        <select
          id="rating_filter"
          bind:value={minRating}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Any rating</option>
          <option value="5">5 stars (Excellent)</option>
          <option value="4">4+ stars (Good or better)</option>
          <option value="3">3+ stars (Average or better)</option>
          <option value="2">2+ stars</option>
        </select>
      </div>

      <!-- Date Range -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label for="date_from" class="block text-sm font-medium text-gray-700 mb-2">
            From Date
          </label>
          <input
            type="date"
            id="date_from"
            bind:value={dateFrom}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label for="date_to" class="block text-sm font-medium text-gray-700 mb-2">
            To Date
          </label>
          <input
            type="date"
            id="date_to"
            bind:value={dateTo}
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <!-- Draft Filter -->
      <div>
        <label for="drafts_filter" class="block text-sm font-medium text-gray-700 mb-2">
          Draft Status
        </label>
        <select
          id="drafts_filter"
          bind:value={draftsFilter}
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All brews</option>
          <option value="only">Drafts only</option>
          <option value="hide">Hide drafts</option>
        </select>
      </div>

      <!-- Experiments Filter -->
      <div>
        <label class="flex items-center gap-2">
          <input
            type="checkbox"
            bind:checked={experimentsOnly}
            class="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <span class="text-sm font-medium text-gray-700">Experiments only</span>
        </label>
      </div>

      <!-- Apply Filters -->
      <div class="flex gap-3 pt-4 border-t">
        <a
          href={buildFilterUrl()}
          class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-center flex items-center justify-center"
        >
          Apply Filters
        </a>
        <button
          type="button"
          onclick={() => clearFilters()}
          class="btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  {/if}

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
      <h3 class="mt-2 text-sm font-medium text-gray-900">
        {#if hasActiveFilters}
          No brews match your filters
        {:else}
          No brews yet
        {/if}
      </h3>
      <p class="mt-1 text-sm text-gray-500">
        {#if hasActiveFilters}
          Try adjusting your filter criteria.
        {:else}
          Get started by logging your first pourover brew.
        {/if}
      </p>
      <div class="mt-6">
        {#if hasActiveFilters}
          <a
            href="/brews"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Clear Filters
          </a>
        {:else}
          <a
            href="/brews/new"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Log First Brew
          </a>
        {/if}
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
