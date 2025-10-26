<script lang="ts">
  import TemplateCard from '$lib/components/TemplateCard.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Templates - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-4xl">
  <div class="flex items-center justify-between mb-6">
    <h1 class="text-2xl font-bold text-gray-900">Brew Templates</h1>
    <a
      href="/templates/new"
      class="btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
    >
      Create Template
    </a>
  </div>

  {#if data.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
      {data.error}
    </div>
  {:else if data.templates.length === 0}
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
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No templates yet</h3>
      <p class="mt-1 text-sm text-gray-500">
        Create your first brew template to save successful recipes.
      </p>
      <div class="mt-6">
        <a
          href="/templates/new"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Create Template
        </a>
      </div>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      {#each data.templates as template (template.id)}
        <TemplateCard {template} />
      {/each}
    </div>
  {/if}
</div>
