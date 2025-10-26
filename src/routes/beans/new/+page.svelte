<script lang="ts">
  import { enhance } from "$app/forms";
  import type { ActionData } from "./$types";

  let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
  <title>Add Bean - Brewery</title>
</svelte:head>

<div class="container mx-auto px-4 py-6 max-w-2xl">
  <div class="mb-6">
    <a href="/beans" class="text-blue-600 hover:text-blue-800 text-sm font-medium">
      ← Back to Beans
    </a>
  </div>

  <h1 class="text-2xl font-bold text-gray-900 mb-6">Add Coffee Bean</h1>

  {#if form?.error}
    <div class="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
      {form.error}
    </div>
  {/if}

  <form method="POST" use:enhance class="space-y-6">
    <!-- Name (Required) -->
    <div>
      <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
        Bean Name <span class="text-red-500">*</span>
      </label>
      <input
        type="text"
        id="name"
        name="name"
        required
        value={form?.name || ""}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., Ethiopia Yirgacheffe"
      />
    </div>

    <!-- Origin -->
    <div>
      <label for="origin" class="block text-sm font-medium text-gray-700 mb-1"> Origin </label>
      <input
        type="text"
        id="origin"
        name="origin"
        value={form?.origin || ""}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., Ethiopia, Colombia"
      />
    </div>

    <!-- Roast Level -->
    <div>
      <label for="roast_level" class="block text-sm font-medium text-gray-700 mb-1">
        Roast Level
      </label>
      <select
        id="roast_level"
        name="roast_level"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">Select roast level</option>
        <option value="light" selected={form?.roast_level === "light"}>Light</option>
        <option value="medium" selected={form?.roast_level === "medium"}>Medium</option>
        <option value="dark" selected={form?.roast_level === "dark"}>Dark</option>
      </select>
    </div>

    <!-- Roaster -->
    <div>
      <label for="roaster" class="block text-sm font-medium text-gray-700 mb-1"> Roaster </label>
      <input
        type="text"
        id="roaster"
        name="roaster"
        value={form?.roaster || ""}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., Blue Bottle, Stumptown"
      />
    </div>

    <!-- Roast Date -->
    <div>
      <label for="roast_date" class="block text-sm font-medium text-gray-700 mb-1">
        Roast Date
      </label>
      <input
        type="date"
        id="roast_date"
        name="roast_date"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>

    <!-- Purchase Date -->
    <div>
      <label for="purchase_date" class="block text-sm font-medium text-gray-700 mb-1">
        Purchase Date
      </label>
      <input
        type="date"
        id="purchase_date"
        name="purchase_date"
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>

    <!-- Blend Composition -->
    <div>
      <label for="blend_composition" class="block text-sm font-medium text-gray-700 mb-1">
        Blend Composition
      </label>
      <input
        type="text"
        id="blend_composition"
        name="blend_composition"
        value={form?.blend_composition || ""}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="e.g., 60% Ethiopia, 40% Colombia"
      />
    </div>

    <!-- Notes -->
    <div>
      <label for="notes" class="block text-sm font-medium text-gray-700 mb-1"> Notes </label>
      <textarea
        id="notes"
        name="notes"
        rows="3"
        value={form?.notes || ""}
        class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholder="Tasting notes, brewing tips, etc."
      ></textarea>
    </div>

    <!-- Submit Button -->
    <div class="flex gap-3 pt-4">
      <button
        type="submit"
        class="flex-1 btn-touch bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Add Bean
      </button>
      <a
        href="/beans"
        class="flex-1 btn-touch bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors text-center flex items-center justify-center"
      >
        Cancel
      </a>
    </div>
  </form>
</div>
