<script lang="ts">
  import { onMount } from 'svelte';
  import { Chart, registerables } from 'chart.js';
  import { enhance } from '$app/forms';
  import type { PageData, ActionData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();

  // Register Chart.js components
  onMount(() => {
    Chart.register(...registerables);
  });

  let chartInstance: Chart | null = null;
  let scatterChartInstance: Chart | null = null;

  // Scatter plot filters
  let selectedBeanFilter = $state('all');
  let selectedTemplateFilter = $state('all');

  // Filter scatter data
  const filteredScatterData = $derived(() => {
    if (!data.scatterData) return [];

    return data.scatterData.filter((point: any) => {
      const beanMatch = selectedBeanFilter === 'all' || point.beanId === selectedBeanFilter;
      const templateMatch =
        selectedTemplateFilter === 'all' || point.templateId === selectedTemplateFilter;
      return beanMatch && templateMatch;
    });
  });

  // CSV download handling
  $effect(() => {
    if (form?.success && form?.csv) {
      const blob = new Blob([form.csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = form.filename || 'brewery-export.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  });

  // Initialize chart after mount
  onMount(() => {
    if (data.weeklyTrends && data.weeklyTrends.length > 1) {
      const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
      if (ctx) {
        chartInstance = new Chart(ctx, {
          type: 'line',
          data: {
            labels: data.weeklyTrends.map((w) => new Date(w.week).toLocaleDateString()),
            datasets: [
              {
                label: 'Weekly Avg Rating',
                data: data.weeklyTrends.map((w) => w.avgRating),
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.3,
                fill: true
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (context) => `Rating: ${context.parsed.y.toFixed(2)}`
                }
              }
            },
            scales: {
              y: {
                min: 0,
                max: 5,
                ticks: { stepSize: 1 }
              }
            }
          }
        });
      }
    }

    return () => {
      if (chartInstance) {
        chartInstance.destroy();
      }
      if (scatterChartInstance) {
        scatterChartInstance.destroy();
      }
    };
  });

  // Update scatter chart when filters change
  $effect(() => {
    const filtered = filteredScatterData();

    if (filtered.length > 0 && typeof document !== 'undefined') {
      const ctx = document.getElementById('scatterChart') as HTMLCanvasElement;
      if (ctx) {
        // Destroy existing chart
        if (scatterChartInstance) {
          scatterChartInstance.destroy();
        }

        // Create new chart with filtered data
        scatterChartInstance = new Chart(ctx, {
          type: 'scatter',
          data: {
            datasets: [
              {
                label: 'Brews',
                data: filtered.map((point: any) => ({
                  x: point.grind,
                  y: point.rating
                })),
                backgroundColor: 'rgba(59, 130, 246, 0.6)',
                borderColor: 'rgb(59, 130, 246)',
                borderWidth: 1,
                pointRadius: 6,
                pointHoverRadius: 8
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            onClick: (event, elements) => {
              // Navigate to brew detail when clicking a point
              if (elements.length > 0) {
                const index = elements[0].index;
                const brewId = filtered[index].brewId;
                window.location.href = `/brews/${brewId}`;
              }
            },
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (context) => {
                    const point = filtered[context.dataIndex];
                    return [
                      `Bean: ${point.beanName}`,
                      `Template: ${point.templateName}`,
                      `Grind: ${point.grind}`,
                      `Rating: ${point.rating.toFixed(2)}`,
                      '',
                      'Click to view brew details'
                    ];
                  }
                }
              }
            },
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Grind Setting'
                },
                min: Math.floor(Math.min(...filtered.map((p: any) => p.grind))) - 1,
                max: Math.ceil(Math.max(...filtered.map((p: any) => p.grind))) + 1
              },
              y: {
                title: {
                  display: true,
                  text: 'Rating'
                },
                min: 0,
                max: 5,
                ticks: { stepSize: 0.5 }
              }
            },
            // Make cursor pointer on hover
            onHover: (event, activeElements) => {
              const canvas = event.native?.target as HTMLCanvasElement;
              if (canvas) {
                canvas.style.cursor = activeElements.length > 0 ? 'pointer' : 'default';
              }
            }
          }
        });
      }
    }
  });
</script>

<svelte:head>
  <title>Analytics - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-6xl">
  <div class="flex items-center justify-between mb-6">
    <div>
      <h1 class="text-3xl font-bold text-gray-900">Analytics</h1>
      <p class="text-gray-600 mt-1">Insights from your brew data</p>
    </div>
    <form method="POST" action="?/exportCSV" use:enhance>
      <button
        type="submit"
        class="btn-touch bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
      >
        Export CSV
      </button>
    </form>
  </div>

  {#if data.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {data.error}
    </div>
  {:else if data.summary && data.summary.totalBrews === 0}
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
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
      <h3 class="mt-2 text-lg font-medium text-gray-900">No data yet</h3>
      <p class="mt-1 text-sm text-gray-500">
        Log some brews and complete them with ratings to see analytics.
      </p>
      <div class="mt-6">
        <a
          href="/brews/new"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Log Your First Brew
        </a>
      </div>
    </div>
  {:else if data.summary}
    <!-- Summary Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-600">Total Brews</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{data.summary.totalBrews}</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-600">Avg Rating</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">
          {data.summary.avgRating.toFixed(1)}
        </p>
        <p class="text-xs text-gray-500">out of 5.0</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-600">Success Rate</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">
          {data.summary.successRate.toFixed(0)}%
        </p>
        <p class="text-xs text-gray-500">4+ stars</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-sm text-gray-600">Experiments</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{data.summary.experimentCount}</p>
      </div>
    </div>

    <!-- Best Of Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-6">
        <p class="text-sm font-medium text-blue-900">Best Bean</p>
        <p class="text-2xl font-bold text-blue-900 mt-2">{data.summary.bestBean.name}</p>
        <p class="text-sm text-blue-700 mt-1">
          {data.summary.bestBean.avgRating.toFixed(1)} avg rating
        </p>
      </div>

      <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 p-6">
        <p class="text-sm font-medium text-green-900">Best Template</p>
        <p class="text-2xl font-bold text-green-900 mt-2">{data.summary.bestTemplate.name}</p>
        <p class="text-sm text-green-700 mt-1">
          {data.summary.bestTemplate.avgRating.toFixed(1)} avg rating
        </p>
      </div>
    </div>

    <!-- Bean Performance Table -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h2 class="text-xl font-semibold text-gray-900 mb-4">Bean Performance</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 font-medium text-gray-700">Bean</th>
              <th class="text-left py-3 px-4 font-medium text-gray-700">Origin</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Brews</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Rating</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Success Rate</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Grind</th>
            </tr>
          </thead>
          <tbody>
            {#each data.beanPerformance as bean}
              <tr class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-3 px-4 font-medium text-gray-900">{bean.name}</td>
                <td class="py-3 px-4 text-gray-600">{bean.origin || '-'}</td>
                <td class="py-3 px-4 text-center text-gray-900">{bean.brewCount}</td>
                <td class="py-3 px-4 text-center font-semibold text-gray-900">
                  {bean.avgRating.toFixed(1)}
                </td>
                <td class="py-3 px-4 text-center text-gray-900">{bean.successRate.toFixed(0)}%</td>
                <td class="py-3 px-4 text-center text-gray-900">
                  {bean.avgGrind > 0 ? bean.avgGrind.toFixed(1) : '-'}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Template Performance Table -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h2 class="text-xl font-semibold text-gray-900 mb-4">Template Performance</h2>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 font-medium text-gray-700">Template</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Brews</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Rating</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Grind</th>
            </tr>
          </thead>
          <tbody>
            {#each data.templatePerformance as template}
              <tr class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-3 px-4 font-medium text-gray-900">{template.name}</td>
                <td class="py-3 px-4 text-center text-gray-900">{template.brewCount}</td>
                <td class="py-3 px-4 text-center font-semibold text-gray-900">
                  {template.avgRating.toFixed(1)}
                </td>
                <td class="py-3 px-4 text-center text-gray-900">
                  {template.avgGrind > 0 ? template.avgGrind.toFixed(1) : '-'}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Bean × Template Matrix -->
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
      <h2 class="text-xl font-semibold text-gray-900 mb-2">Bean × Template Performance</h2>
      <p class="text-sm text-gray-600 mb-4">
        Which bean/template combinations work best? Higher ratings = better match.
      </p>
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200">
              <th class="text-left py-3 px-4 font-medium text-gray-700">Bean</th>
              <th class="text-left py-3 px-4 font-medium text-gray-700">Template</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Brews</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Rating</th>
              <th class="text-center py-3 px-4 font-medium text-gray-700">Avg Grind</th>
            </tr>
          </thead>
          <tbody>
            {#each data.beanTemplateMatrix.sort((a, b) => b.avgRating - a.avgRating) as combo}
              <tr class="border-b border-gray-100 hover:bg-gray-50">
                <td class="py-3 px-4 text-gray-900">{combo.beanName}</td>
                <td class="py-3 px-4 text-gray-700">{combo.templateName}</td>
                <td class="py-3 px-4 text-center text-gray-900">{combo.brewCount}</td>
                <td class="py-3 px-4 text-center">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold {combo.avgRating >=
                    4.5
                      ? 'bg-green-100 text-green-800'
                      : combo.avgRating >= 4
                        ? 'bg-blue-100 text-blue-800'
                        : combo.avgRating >= 3
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'}"
                  >
                    {combo.avgRating.toFixed(1)}
                  </span>
                </td>
                <td class="py-3 px-4 text-center text-gray-900">
                  {combo.avgGrind > 0 ? combo.avgGrind.toFixed(1) : '-'}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      {#if data.beanTemplateMatrix.length === 0}
        <p class="text-sm text-gray-500 text-center py-4">
          No rated brews yet. Complete some brews with ratings to see combinations.
        </p>
      {/if}
    </div>

    <!-- Grind vs Rating Scatter Plot -->
    {#if data.scatterData && data.scatterData.length > 0}
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 class="text-xl font-semibold text-gray-900 mb-2">Grind Size vs Rating Analysis</h2>
        <p class="text-sm text-gray-600 mb-4">
          Explore how grind settings affect ratings for different beans and templates.
        </p>

        <!-- Filter Selectors -->
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label for="bean-filter" class="block text-sm font-medium text-gray-700 mb-2">
              Filter by Bean
            </label>
            <select
              id="bean-filter"
              bind:value={selectedBeanFilter}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Beans ({data.scatterData.length} brews)</option>
              {#each data.uniqueBeans as bean}
                <option value={bean.id}>
                  {bean.name} ({data.scatterData.filter((p: any) => p.beanId === bean.id).length})
                </option>
              {/each}
            </select>
          </div>

          <div>
            <label for="template-filter" class="block text-sm font-medium text-gray-700 mb-2">
              Filter by Template
            </label>
            <select
              id="template-filter"
              bind:value={selectedTemplateFilter}
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Templates ({data.scatterData.length} brews)</option>
              {#each data.uniqueTemplates as template}
                <option value={template.id}>
                  {template.name} ({data.scatterData.filter((p: any) => p.templateId === template.id)
                    .length})
                </option>
              {/each}
            </select>
          </div>
        </div>

        <!-- Chart -->
        <div class="h-80">
          <canvas id="scatterChart"></canvas>
        </div>

        <p class="text-xs text-gray-500 mt-4 text-center">
          Showing {filteredScatterData().length} brews • Click any point to view brew details
        </p>
      </div>
    {/if}

    <!-- Rating Trends Chart -->
    {#if data.weeklyTrends.length > 1}
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h2 class="text-xl font-semibold text-gray-900 mb-4">Rating Trends Over Time</h2>
        <div class="h-64">
          <canvas id="trendChart"></canvas>
        </div>
      </div>
    {/if}

    <!-- Additional Stats -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-xs text-gray-600">Avg Grind</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">
          {data.summary.avgGrind > 0 ? data.summary.avgGrind.toFixed(1) : 'N/A'}
        </p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-xs text-gray-600">Avg Ratio</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">
          {data.summary.avgRatio > 0 ? `1:${data.summary.avgRatio.toFixed(1)}` : 'N/A'}
        </p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-xs text-gray-600">Unique Beans</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{data.beanPerformance.length}</p>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <p class="text-xs text-gray-600">Templates Used</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{data.templatePerformance.length}</p>
      </div>
    </div>
  {/if}
</div>
