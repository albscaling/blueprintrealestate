<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { getDashboardStats } from '$lib/services/admin';
	import Navigation from '$lib/components/Navigation.svelte';
	import PropertyCard from '$lib/components/PropertyCard.svelte';

	let user = $state(null);
	let stats = $state({
		totalProperties: 0,
		pendingRequests: 0,
		totalAgents: 0,
		recentProperties: 0
	});
	let loading = $state(true);

	// Properties will be loaded client-side
	let properties = $state([]);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		await loadStats();
		await loadAdminProperties();
	}

	async function loadStats() {
		const { data } = await getDashboardStats();
		if (data) {
			stats = data;
		}
		loading = false;
	}

	async function loadAdminProperties() {
		if (!user) return;
		
		// Load only properties created by this admin
		const { data } = await supabase
			.from('properties')
			.select(`
				*,
				property_type:property_type_id (id, name, slug, icon)
			`)
			.eq('created_by', user.id)
			.order('created_at', { ascending: false })
			.limit(12);
		
		if (data) {
			properties = data;
		}
	}

	onMount(checkAuth);

	const quickActions = [
		{
			title: 'Manage Agents',
			description: 'View, edit and manage all agents',
			href: '/admin/manageAgents',
			icon: '👥',
			color: 'emerald'
		},
		{
			title: 'Create Agent',
			description: 'Add a new agent account',
			href: '/admin/createAgent',
			icon: '👤',
			color: 'blue'
		},
		{
			title: 'Add Property',
			description: 'Add a property directly',
			href: '/admin/addProperty',
			icon: '🏠',
			color: 'violet'
		},
		{
			title: 'Review Requests',
			description: 'Approve or reject submissions',
			href: '/admin/requests',
			icon: '📋',
			color: 'amber'
		},
		{
			title: 'Manage Properties',
			description: 'Edit your properties',
			href: '/admin/manageProperty',
			icon: '🏘️',
			color: 'indigo'
		}
	];
</script>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-24 sm:pt-28 pb-8 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-6 sm:mb-8">
			<h1 class="text-2xl sm:text-3xl font-bold text-slate-800">Admin Dashboard</h1>
			<p class="mt-1 text-slate-500">Manage your real estate platform</p>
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
			<div class="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
					<div>
						<p class="text-sm font-medium text-slate-500">Total Properties</p>
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.totalProperties}</p>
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
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.pendingRequests}</p>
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
						<p class="text-sm font-medium text-slate-500">Total Agents</p>
							<p class="mt-2 text-3xl font-bold text-slate-800">{stats.totalAgents}</p>
						</div>
						<div class="rounded-full bg-emerald-100 p-3">
							<svg class="h-6 w-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
							</svg>
						</div>
					</div>
				</div>

			<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
				<div class="flex items-center justify-between">
				<div>
					<p class="text-sm font-medium text-slate-500">New (30 days)</p>
						<p class="mt-2 text-3xl font-bold text-slate-800">{stats.recentProperties}</p>
					</div>
					<div class="rounded-full bg-slate-100 p-3">
						<svg class="h-6 w-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
							</svg>
						</div>
					</div>
				</div>
			</div>

			<!-- Quick Actions -->
			<div>
				<h2 class="mb-4 text-base sm:text-lg font-semibold text-slate-800">Quick Actions</h2>
				<div class="grid gap-4 sm:gap-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
					{#each quickActions as action}
						<a
							href={resolve(action.href)}
							class="group rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm transition hover:shadow-md hover:border-{action.color}-200"
						>
							<div class="mb-3 sm:mb-4 text-3xl sm:text-4xl">{action.icon}</div>
							<h3 class="mb-1 sm:mb-2 text-sm sm:text-base font-semibold text-slate-800">{action.title}</h3>
							<p class="text-xs sm:text-sm text-slate-500">{action.description}</p>
						</a>
					{/each}
				</div>
			</div>

			{#if properties && properties.length}
				<!-- Admin's own properties -->
			<div class="mt-6 sm:mt-8">
				<div class="flex items-center justify-between mb-4">
					<h2 class="text-base sm:text-lg font-semibold text-slate-800">My Properties</h2>
					<a href={resolve('/admin/manageProperty')} class="text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900">Manage all →</a>
					</div>
					<div class="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{#each properties as property}
							<PropertyCard {property} />
						{/each}
					</div>
				</div>
			{/if}
		{/if}
	</div>
</div>
