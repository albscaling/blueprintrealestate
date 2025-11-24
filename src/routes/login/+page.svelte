<script>
	import { supabase } from '$lib/supabaseClient';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let email = $state('');
	let password = $state('');
	let user = $state(null);
	let errorMsg = $state('');
	let pending = $state(false);
	
	async function refreshUser() {
		const { data } = await supabase.auth.getUser();
		user = data?.user ?? null;
	}

	onMount(async () => {
		await refreshUser();
		if (user) {
			const role = user?.app_metadata?.role || user?.user_metadata?.role;
			if (role === 'admin') {
				goto(resolve('/admin'));
			} else if (role === 'agent') {
				const slug = user.user_metadata?.slug;
				if (slug) {
					goto(resolve(`/agent/${slug}`));
				}
			}
		}
	});

	async function handleLogin(e) {
		e.preventDefault();
		pending = true;
		errorMsg = '';
		const { data, error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) {
			errorMsg = error.message;
			pending = false;
			return;
		}
		await refreshUser();
		const role = data.user?.app_metadata?.role || data.user?.user_metadata?.role;
		// Redirect admins to /admin; agents to their dashboard; others to homepage.
		if (role === 'admin') {
			goto(resolve('/admin'));
		} else if (role === 'agent') {
			const slug = data.user.user_metadata?.slug;
			if (slug) {
				goto(resolve(`/agent/${slug}`));
			} else {
				goto(resolve('/'));
			}
		} else {
			goto(resolve('/'));
		}
	}

	async function handleLogout() {
		await supabase.auth.signOut();
		await refreshUser();
	}
</script>

<svelte:head>
	<title>Login | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<section class="mx-auto max-w-md px-4 pt-28 pb-16 sm:px-6 lg:px-8">
		{#if user}
			<div class="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
				<h1 class="text-xl font-semibold text-slate-900">Welcome, {user.email}</h1>
				<p class="text-sm text-slate-600">You are logged in.</p>
				<div class="flex gap-3">
					<a
						href={resolve('/admin')}
						class="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
						>Go to Dashboard</a
					>
					<button
						onclick={handleLogout}
						class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
						>Logout</button
					>
				</div>
			</div>
		{:else}
			<h1 class="mb-2 text-2xl font-semibold text-slate-900">Login</h1>
			<p class="mb-6 text-sm text-slate-600">Login to access your dashboard.</p>
			{#if errorMsg}
				<div class="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">{errorMsg}</div>
			{/if}
			<form
				class="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
				onsubmit={handleLogin}
				autocomplete="off"
			>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="email">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						bind:value={email}
						required
						class="mt-1 w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>
				<div>
					<label class="block text-sm font-medium text-slate-700" for="password">Password</label>
					<input
						id="password"
						name="password"
						type="password"
						bind:value={password}
						required
						class="mt-1 w-full rounded-lg border-slate-300 focus:border-slate-600 focus:ring-slate-600"
					/>
				</div>
				<button
					type="submit"
					class="inline-flex w-full items-center justify-center rounded-lg bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
					disabled={pending}
				>
					{pending ? 'Logging in…' : 'Login'}
				</button>
			</form>
		{/if}
	</section>

	<Footer />
</div>
