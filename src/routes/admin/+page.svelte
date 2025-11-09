<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';

	let user = null;

	async function checkAuth() {
		const { data } = await supabase.auth.getUser();
		user = data?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'admin') {
			goto(resolve('/login'));
		}
	}

	onMount(checkAuth);

	const cards = [
		{
			title: 'Create Agent',
			description: 'Add a new agent account to the system',
			href: '/admin/createAgent',
			icon: '👤'
		},
		{
			title: 'Add Property',
			description: 'Directly add a property to listings',
			href: '/admin/addProperty',
			icon: '🏠'
		},
		{
			title: 'Review Requests',
			description: 'Approve or decline agent property submissions',
			href: '/admin/requests',
			icon: '📋'
		}
	];
</script>

<section class="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
	<div>
		<h1 class="text-3xl font-bold tracking-tight text-slate-900">Admin Dashboard</h1>
		<p class="mt-2 text-slate-600">Manage agents, properties, and review submissions</p>
	</div>

	<div class="grid gap-6 md:grid-cols-3">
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
