<script>
  import { supabase } from '$lib/supabaseClient';
  import { onMount } from 'svelte';

  let email = '';
  let password = '';
  let user = null;
  let errorMsg = '';
  let pending = false;

  async function refreshUser() {
    const { data } = await supabase.auth.getUser();
    user = data?.user ?? null;
  }

  onMount(refreshUser);

  async function handleLogin(e) {
    e.preventDefault();
    pending = true;
    errorMsg = '';
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      errorMsg = error.message;
    } else {
      console.log('Admin logged in:', data.user);
      await refreshUser();
    }
    pending = false;
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    await refreshUser();
  }
</script>

<section class="mx-auto max-w-md px-4 sm:px-6 lg:px-8 py-16">
  {#if user}
    <div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <h1 class="text-xl font-semibold text-slate-900">Welcome, {user.email}</h1>
      <p class="text-sm text-slate-600">You are logged in.</p>
      <div class="flex gap-3">
        <a href="/" class="rounded-lg bg-blue-600 text-white font-semibold px-4 py-2 text-sm hover:bg-blue-700">Go to homepage</a>
        <button onclick={handleLogout} class="rounded-lg bg-slate-800 text-white font-semibold px-4 py-2 text-sm hover:bg-slate-900">Log out</button>
      </div>
    </div>
  {:else}
    <h1 class="text-2xl font-semibold text-slate-900 mb-2">Log in</h1>
    <p class="text-sm text-slate-600 mb-6">Admins can sign in with their email and password.</p>
    {#if errorMsg}
      <div class="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-2">{errorMsg}</div>
    {/if}
    <form class="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm" onsubmit={handleLogin} autocomplete="off">
      <div>
        <label class="block text-sm font-medium text-slate-700" for="email">Email</label>
        <input id="email" name="email" type="email" bind:value={email} required class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600" />
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700" for="password">Password</label>
        <input id="password" name="password" type="password" bind:value={password} required class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600" />
      </div>
      <button type="submit" class="w-full inline-flex items-center justify-center rounded-lg bg-blue-600 text-white font-semibold px-6 py-3 text-sm hover:bg-blue-700 disabled:opacity-60" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  {/if}
</section>