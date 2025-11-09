<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { extractRole } from '$lib/services/auth';

	export let form;

	let user = null;
	let accessToken = '';

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';
	}

	onMount(checkAuth);
</script>

<section class="mx-auto max-w-2xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
	<div>
		<a href={resolve('/admin')} class="text-sm text-blue-600 hover:text-blue-700"
			>← Back to Dashboard</a
		>
		<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">Create Agent</h1>
		<p class="mt-2 text-slate-600">Add a new agent account to the system</p>
	</div>

	{#if form?.success}
		<div class="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-700">
			Agent created successfully! They can now log in with their credentials.
		</div>
	{:else if form?.message}
		<div class="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
			{form.message}
		</div>
	{/if}

	<form
		method="post"
		use:enhance
		class="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
	>
		{#if accessToken}
			<input type="hidden" name="access_token" value={accessToken} />
		{/if}

		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<div>
				<label class="block text-sm font-medium text-slate-700" for="firstName">First Name</label>
				<input
					id="firstName"
					name="firstName"
					required
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
			</div>
			<div>
				<label class="block text-sm font-medium text-slate-700" for="lastName">Last Name</label>
				<input
					id="lastName"
					name="lastName"
					required
					class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
				/>
			</div>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="email">Email</label>
			<input
				id="email"
				name="email"
				type="email"
				required
				class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
			/>
		</div>

		<div>
			<label class="block text-sm font-medium text-slate-700" for="password">Password</label>
			<input
				id="password"
				name="password"
				type="password"
				required
				minlength="6"
				class="mt-1 w-full rounded-md border-slate-300 focus:border-blue-600 focus:ring-blue-600"
			/>
			<p class="mt-1 text-xs text-slate-500">Minimum 6 characters</p>
		</div>

		<div class="flex justify-end gap-3">
			<a
				href={resolve('/admin')}
				class="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
			>
				Cancel
			</a>
			<button
				type="submit"
				class="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
			>
				Create Agent
			</button>
		</div>
	</form>
</section>
