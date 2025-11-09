<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole, getFullName } from '$lib/services/auth';
	import { page } from '$app/stores';

	let user = null;
	let agentName = '';

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);

		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}

		agentName = getFullName(user);

		// Verify URL matches agent's name
		const urlSlug = $page.params.name;
		const userSlug = user.user_metadata?.slug;
		if (urlSlug !== userSlug) {
			goto(resolve(`/agent/${userSlug}`));
		}
	}

	onMount(checkAuth);

	const cards = [
		{
			title: 'Add Property',
			description: 'Submit a new property for admin approval',
			href: `/agent/${$page.params.name}/addProperty`,
			icon: '🏠'
		},
		{
			title: 'My Requests',
			description: 'View status of your submitted properties',
			href: `/agent/${$page.params.name}/requests`,
			icon: '📋'
		}
	];
</script>

<section class="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight text-slate-900">Agent Dashboard</h1>
		<p class="mt-2 text-slate-600">Welcome, {agentName}!</p>
	</div>

	<div class="grid gap-6 md:grid-cols-2">
		{#each cards as card (card.href)}
			<a
				href={resolve(card.href)}
				class="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
			>
				<div class="mb-4 text-4xl">{card.icon}</div>
				<h3 class="mb-2 text-lg font-semibold text-slate-900">{card.title}</h3>
				<p class="text-sm text-slate-600">{card.description}</p>
			</a>
		{/each}
	</div>
</section>
