<script lang="ts">
  import ExperimentalFieldsSelector from "./ExperimentalFieldsSelector.svelte";

  let {
    isExperiment = $bindable(false),
    experimentName = $bindable(""),
    experimentVariables = $bindable(""),
    experimentalFields = $bindable(new Set<string>())
  }: {
    isExperiment: boolean;
    experimentName: string;
    experimentVariables: string;
    experimentalFields: Set<string>;
  } = $props();
</script>

<div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
  <label class="flex items-center gap-2 mb-3">
    <input
      type="checkbox"
      bind:checked={isExperiment}
      class="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
    />
    <span class="text-sm font-medium text-purple-900"> Mark as Experiment </span>
  </label>

  {#if isExperiment}
    <div class="space-y-3">
      <div>
        <label for="experiment_name" class="block text-sm font-medium text-purple-900 mb-1">
          Experiment Name
        </label>
        <input
          type="text"
          id="experiment_name"
          name="experiment_name"
          bind:value={experimentName}
          class="w-full px-3 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
          placeholder="e.g., Grind Size Test, Temperature Experiment"
        />
      </div>
      <div>
        <label for="experiment_variables" class="block text-sm font-medium text-purple-900 mb-1">
          Variables Being Tested
        </label>
        <input
          type="text"
          id="experiment_variables"
          name="experiment_variables"
          bind:value={experimentVariables}
          class="w-full px-3 py-2 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
          placeholder="e.g., Testing grind settings 13, 15, 17"
        />
      </div>

      <ExperimentalFieldsSelector bind:experimentalFields />
    </div>
  {:else}
    <p class="text-xs text-purple-700">
      Use experiments to systematically test brewing variables
    </p>
  {/if}

  <!-- Hidden field for form submission -->
  <input type="hidden" name="is_experiment" value={isExperiment ? "true" : "false"} />
</div>
