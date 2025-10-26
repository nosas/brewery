<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ActionData } from './$types';

  export let form: ActionData;

  let loading = false;
</script>

<svelte:head>
  <title>Login - Brewery</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 px-4">
  <div class="max-w-md w-full">
    <div class="bg-white rounded-2xl shadow-xl p-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Brewery</h1>
        <p class="text-gray-600">Coffee logging & analytics</p>
      </div>

      <!-- Login Form -->
      <form
        method="POST"
        use:enhance={() => {
          loading = true;
          return async ({ update }) => {
            await update();
            loading = false;
          };
        }}
        class="space-y-6"
      >
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            autocomplete="email"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            autocomplete="current-password"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
            placeholder="••••••••"
          />
        </div>

        {#if form?.error}
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {form.error}
          </div>
        {/if}

        {#if form?.success}
          <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
            {form.message}
          </div>
        {/if}

        <button
          type="submit"
          disabled={loading}
          class="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <!-- Help Text -->
      <div class="mt-6 text-center text-sm text-gray-600">
        <p>Don't have an account? Contact the admin to get access.</p>
      </div>
    </div>

    <!-- Info Section -->
    <div class="mt-8 text-center text-sm text-gray-700 bg-white/50 rounded-lg p-4">
      <p class="font-medium mb-1">Guest Access</p>
      <p>Guests can view all brew logs and analytics (read-only)</p>
      <p class="mt-2 font-medium">Admin Access</p>
      <p>Admins can create and manage brews, beans, and templates</p>
    </div>
  </div>
</div>
