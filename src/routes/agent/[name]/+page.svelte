<script>
	let { data } = $props();
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole, getFullName } from '$lib/services/auth';
	import { page } from '$app/stores';
	import { getAgentStats } from '$lib/services/agents';
	import Navigation from '$lib/components/Navigation.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let user = $state(null);
	let agentName = $state('');
	let stats = $state({ propertyCount: 0, pendingCount: 0, approvedCount: 0 });
	let loading = $state(true);
	
	// Server-provided data
	let properties = $state(data?.properties || []);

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
			return;
		}

		await loadStats();
	}

	async function loadStats() {
		if (user?.id) {
			const { data } = await getAgentStats(user.id);
			if (data) {
				stats = data;
			}
		}
		loading = false;
	}

	onMount(checkAuth);

	const cards = [
		{
			title: 'Add Property',
			description: 'Submit a new property for approval',
			href: `/agent/${$page.params.name}/addProperty`,
			icon: '🏠',
			color: 'violet'
		},
		{
			title: 'My Requests',
			description: 'View status of your submissions',
			href: `/agent/${$page.params.name}/requests`,
			icon: '📋',
			color: 'amber'
		},
		{
			title: 'Manage Properties',
			description: 'Edit your approved properties',
			href: `/agent/${$page.params.name}/manageProperty`,
			icon: '🏘️',
			color: 'indigo'
		},
		{
			title: 'Edit Profile',
			description: 'Update profile and contact details',
			href: `/agent/${$page.params.name}/profile`,
			icon: '👤',
			color: 'emerald'
		}
	];
</script>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8">
			<h1 class="text-3xl font-bold text-slate-800">Agent Dashboard</h1>
			<p class="mt-1 text-slate-500">Welcome, {agentName}!</p>
		</div>

		{#if loading}
			<div class="flex items-center justify-center py-12">
				<div class="text-center">
					<div class="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-slate-800"></div>
					<p class="mt-4 text-slate-500">Loading dashboard...</p>
				</div>
			</div>
		{:else}
			<!-- Stats Grid -->
			<div class="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-slate-500">Total Properties</p>
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.propertyCount}</p>
						</div>
						<div class="rounded-full bg-violet-100 p-3">
							<svg class="h-6 w-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
							</svg>
						</div>
					</div>
				</div>

				<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-slate-500">Pending Requests</p>
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.pendingCount}</p>
						</div>
						<div class="rounded-full bg-amber-100 p-3">
							<svg class="h-6 w-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
							</svg>
						</div>
					</div>
				</div>

				<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
					<div class="flex items-center justify-between">
						<div>
							<p class="text-sm font-medium text-slate-500">Approved</p>
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.approvedCount}</p>
						</div>
						<div class="rounded-full bg-emerald-100 p-3">
							<svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
							</svg>
						</div>
					</div>
				</div>
			</div>

			<!-- Quick Actions -->
			<div>
				<h2 class="mb-4 text-lg font-semibold text-slate-800">Quick Actions</h2>
				<div class="grid gap-6 md:grid-cols-3">
					{#each cards as card}
						<a
							href={resolve(card.href)}
							class="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
						>
							<div class="mb-4 text-4xl">{card.icon}</div>
							<h3 class="mb-2 text-base font-semibold text-slate-800">{card.title}</h3>
							<p class="text-sm text-slate-500">{card.description}</p>
						</a>
					{/each}
				</div>
			</div>

			{#if properties && properties.length}
				<!-- My approved properties (server-provided) -->
				<div class="mt-8">
					<h2 class="mb-4 text-lg font-semibold text-slate-800">My Properties</h2>
					<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{#each properties as property}
							<PropertyCard {property} />
						{/each}
					</div>
					<div class="mt-4 text-right">
						<a href={resolve(`/listings/agent/${data?.agent?.id || ''}`)} class="text-sm font-medium text-slate-700 hover:underline">View all my properties →</a>
					</div>
				</div>
			{/if}
		{/if}
	</div>
	
	<Footer />
</div>
