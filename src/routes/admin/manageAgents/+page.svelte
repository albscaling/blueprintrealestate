<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { deleteAgent } from '$lib/services/admin';
	import { getAgentStats } from '$lib/services/agents';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { data } = $props();

	let user = $state(null);
	let accessToken = $state('');
	let loading = $state(false);
	let deleteModal = $state(null);
	let deleting = $state(false);
	let agents = $state(data.agents || []);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'admin') {
			goto(resolve('/login'));
			return;
		}
		const sess = await supabase.auth.getSession();
		accessToken = sess.data.session?.access_token || '';
		await loadStats();
	}

	async function loadStats() {
		loading = true;
		// Load stats for each agent
		const agentsWithStats = await Promise.all(
			agents.map(async (agent) => {
				const { data: stats } = await getAgentStats(agent.id);
				return { ...agent, stats: stats || { propertyCount: 0, pendingCount: 0, approvedCount: 0 } };
			})
		);
		agents = agentsWithStats;
		loading = false;
	}

	function confirmDelete(agent) {
		deleteModal = agent;
	}

	function cancelDelete() {
		deleteModal = null;
	}

	async function handleDelete() {
		if (!deleteModal) return;
		deleting = true;
		const { success } = await deleteAgent(deleteModal.id, accessToken);
		if (success) {
			agents = agents.filter((a) => a.id !== deleteModal.id);
			deleteModal = null;
		} else {
			alert('Failed to delete agent');
		}
		deleting = false;
	}

	onMount(checkAuth);
</script>

<svelte:head>
	<title>Manage Agents | Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />

	<div class="mx-auto max-w-7xl px-4 pt-24 sm:pt-28 pb-8 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
			<div>
				<h1 class="text-2xl sm:text-3xl font-bold text-slate-800">Manage Agents</h1>
				<p class="mt-1 text-sm sm:text-base text-slate-500">View and manage all agents in the system</p>
			</div>
			<a
				href={resolve('/admin/createAgent')}
				class="rounded-lg bg-slate-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 text-center whitespace-nowrap"
			>
				+ Create Agent
			</a>
		</div>

		{#if agents.length === 0}
			<div class="rounded-xl border border-slate-200 bg-white p-12 text-center">
				<p class="text-slate-500">No agents found</p>
				<a
					href={resolve('/admin/createAgent')}
					class="mt-4 inline-block text-sm font-medium text-slate-800 hover:underline"
				>
					Create your first agent
				</a>
			</div>
		{:else}
			<!-- Mobile Card List (shown on small screens) -->
			<div class="grid sm:hidden gap-4">
				{#each agents as agent}
					<div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
						<div class="flex items-center gap-3">
							{#if agent.profile_image_url}
								<img src={agent.profile_image_url} alt={agent.full_name || agent.email} class="h-12 w-12 rounded-full object-cover" />
							{:else}
								<div class="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200 text-slate-600 font-medium">
									{(agent.email || 'A')[0].toUpperCase()}
								</div>
							{/if}

							<div class="min-w-0">
								<div class="text-sm font-semibold text-slate-800 truncate">{agent.full_name || 'Unknown'}</div>
								<div class="text-xs text-slate-500 truncate">{agent.email || 'No email'}</div>
							</div>
						</div>

						<div class="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600">
							{#if agent.phone}
								<span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
									<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
									{agent.phone}
								</span>
							{/if}
							{#if agent.city}
								<span class="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
									<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
									{agent.city}
								</span>
							{/if}
							<span class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-emerald-800">
								<strong>{agent.stats?.propertyCount || 0}</strong>&nbsp;Properties
							</span>
							<span class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-amber-800">
								<strong>{agent.stats?.pendingCount || 0}</strong>&nbsp;Pending
							</span>
						</div>

						<div class="mt-4 flex flex-col sm:flex-row gap-2">
							<a href={resolve(`/listings/agent/${agent.id}`)} class="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700 hover:bg-slate-50">View Properties</a>
							<button type="button" onclick={() => confirmDelete(agent)} class="w-full rounded-lg bg-red-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-red-700">Delete</button>
						</div>
					</div>
				{/each}
			</div>

			<!-- Table (hidden on mobile) -->
			<div class="hidden sm:block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
				<div class="overflow-x-auto">
				<table class="min-w-full divide-y divide-slate-200">
					<thead class="bg-slate-50">
						<tr>
							<th class="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Agent
							</th>
							<th class="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 hidden sm:table-cell">
								Contact
							</th>
							<th class="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Properties
							</th>
							<th class="px-3 sm:px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 hidden md:table-cell">
								Pending
							</th>
							<th class="px-3 sm:px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
								Actions
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200 bg-white">
						{#each agents as agent}
							<tr class="transition hover:bg-slate-50">
								<td class="whitespace-nowrap px-3 sm:px-6 py-4">
									<div class="flex items-center">
										{#if agent.profile_image_url}
											<img
												src={agent.profile_image_url}
												alt={agent.full_name || agent.email}
												class="h-10 w-10 rounded-full object-cover"
											/>
										{:else}
											<div class="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-slate-600 font-medium">
												{(agent.email || 'A')[0].toUpperCase()}
											</div>
										{/if}
										<div class="ml-4">
											<div class="text-sm font-medium text-slate-800">
												{agent.full_name || 'Unknown'}
											</div>
											<div class="text-sm text-slate-500">{agent.email || 'No email'}</div>
										</div>
									</div>
								</td>
								<td class="whitespace-nowrap px-3 sm:px-6 py-4 hidden sm:table-cell">
									<div class="text-sm text-slate-800">{agent.phone || 'No phone'}</div>
									<div class="text-sm text-slate-500">{agent.city || 'No city'}</div>
								</td>
								<td class="whitespace-nowrap px-3 sm:px-6 py-4">
									<div class="text-sm font-medium text-slate-800">
										{agent.stats?.propertyCount || 0}
									</div>
								</td>
								<td class="whitespace-nowrap px-3 sm:px-6 py-4 hidden md:table-cell">
									<span class="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
										{agent.stats?.pendingCount || 0}
									</span>
								</td>
								<td class="whitespace-nowrap px-3 sm:px-6 py-4 text-right text-sm font-medium">medium">
									<div class="flex flex-col sm:flex-row sm:justify-end gap-2">
									<a
										href={resolve(`/listings/agent/${agent.id}`)}
										class="text-slate-600 hover:text-slate-800 text-xs sm:text-sm"
									>
										View Properties
									</a>
									<button
										type="button"
										onclick={() => confirmDelete(agent)}
										class="text-red-600 hover:text-red-800 text-xs sm:text-sm"
										>
											Delete
										</button>
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
				</div>
			</div>
		{/if}
	</div>

	<!-- Delete Confirmation Modal -->
	{#if deleteModal}
		<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
			<div class="max-w-md rounded-xl bg-white p-6 shadow-xl">
				<h3 class="text-lg font-semibold text-slate-800">Delete Agent?</h3>
				<p class="mt-2 text-sm text-slate-600">
					Are you sure you want to delete {deleteModal.full_name || deleteModal.email}? 
					This action cannot be undone.
				</p>
				<div class="mt-6 flex justify-end gap-3">
				<button
					type="button"
					onclick={cancelDelete}
					class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
					disabled={deleting}
				>
					Cancel
				</button>
				<button
					type="button"
					onclick={handleDelete}
					class="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
					disabled={deleting}
				>
					{deleting ? 'Deleting...' : 'Delete'}
				</button>
			</div>
		</div>
	</div>
{/if}

<Footer />
</div>
