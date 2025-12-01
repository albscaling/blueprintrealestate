<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import { getAgentStats } from '$lib/services/agents';

	let { data } = $props();

	let agents = $state(data.agents || []);
	let agentStats = $state({});
	let loading = $state(true);

	async function loadStats() {
		// Load stats for each agent
		for (const agent of agents) {
			const { data: stats } = await getAgentStats(agent.id);
			agentStats[agent.id] = stats || { propertyCount: 0, pendingCount: 0, approvedCount: 0 };
		}
		loading = false;
	}

	onMount(loadStats);
</script>

<svelte:head>
	<title>Our Agents | Blueprint Real Estate</title>
	<meta name="description" content="Meet our professional real estate agents" />
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="public" />

	<!-- Page Header -->
	<div class="bg-white border-b border-slate-200 pt-20">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
			<h1 class="text-3xl sm:text-4xl font-bold text-slate-900">Our Agents</h1>
			<p class="mt-2 text-slate-600">
				Professional real estate agents ready to help you find your ideal property
			</p>
		</div>
	</div>

	<!-- Agents Grid -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
		{#if loading}
			<div class="flex items-center justify-center py-24">
				<div class="text-center">
					<div class="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto"></div>
					<p class="mt-4 text-slate-600">Loading agents...</p>
				</div>
			</div>
		{:else if agents.length === 0}
			<div class="bg-white rounded-xl shadow-sm p-12 text-center">
				<p class="text-slate-600">No agents available at the moment.</p>
			</div>
		{:else}
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{#each agents as agent}
					<div class="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow">
						<div class="p-6">
							<div class="flex items-center gap-4 mb-4">
								{#if agent.profile_image_url}
									<img
										src={agent.profile_image_url}
										alt={agent.full_name || agent.email || 'Agent'}
										class="w-16 h-16 rounded-full object-cover border-2 border-slate-200"
									/>
								{:else}
									<div class="w-16 h-16 rounded-full bg-slate-200 flex items-center justify-center text-2xl font-bold text-slate-700">
										{(agent.full_name || agent.email || 'A')[0].toUpperCase()}
									</div>
								{/if}
								
								<div class="flex-1 min-w-0">
									<h3 class="text-lg font-bold text-slate-900 truncate">
										{agent.full_name || 'Agent'}
									</h3>
									{#if agent.email}
										<p class="text-sm text-slate-600 truncate">{agent.email}</p>
									{/if}
								</div>
							</div>

							{#if agent.bio}
								<p class="text-slate-600 text-sm mb-4 line-clamp-3">{agent.bio}</p>
							{/if}

							<div class="flex items-center gap-4 mb-4 text-sm text-slate-600">
								{#if agent.phone}
									<span class="flex items-center gap-1">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
										</svg>
										{agent.phone}
									</span>
								{/if}
								{#if agent.city}
									<span class="flex items-center gap-1">
										<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
											<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
										</svg>
										{agent.city}
									</span>
								{/if}
							</div>

				{#if agentStats[agent.id]}
					<div class="flex gap-4 mb-4 py-3 border-t border-slate-200">
						<div class="text-center flex-1">
							<div class="text-2xl font-bold text-slate-800">{agentStats[agent.id].propertyCount}</div>
							<div class="text-xs text-slate-600">Properties</div>
						</div>
					</div>
				{/if}							<button
								onclick={() => goto(`/listings/agent/${agent.id}`)}
								class="w-full bg-slate-800 text-white py-2 rounded-lg hover:bg-slate-700 font-semibold"
							>
								View Properties
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<Footer />
</div>
