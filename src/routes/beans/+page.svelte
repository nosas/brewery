<script lang="ts">
  import BeanCard from "$lib/components/BeanCard.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Beans - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-4xl">
  <div class="flex items-center justify-between mb-4">
    <h1 class="text-2xl font-bold text-gray-900">Coffee Beans</h1>
    <a
      href="/beans/new"
      class="btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
    >
      Add Bean
    </a>
  </div>

  <!-- Archive Toggle -->
  <div class="mb-6">
    <a
      href="/beans{data.showArchived ? '' : '?archived=true'}"
      class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
    >
      {#if data.showArchived}
        <span>✓ Showing Archived</span>
      {:else}
        <span>Show Archived</span>
      {/if}
    </a>
  </div>

  {#if data.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
      {data.error}
    </div>
  {:else if data.beans.length === 0}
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
          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
        />
      </svg>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No beans yet</h3>
      <p class="mt-1 text-sm text-gray-500">Get started by adding your first coffee bean.</p>
      <div class="mt-6">
        <a
          href="/beans/new"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Add Bean
        </a>
      </div>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      {#each data.beans as bean (bean.id)}
        <BeanCard {bean} />
      {/each}
    </div>
  {/if}
</div>
