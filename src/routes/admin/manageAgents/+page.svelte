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

	<div class="mx-auto max-w-7xl px-4 pt-28 pb-8 sm:px-6 lg:px-8">
		<!-- Header -->
		<div class="mb-8 flex items-center justify-between">
			<div>
				<h1 class="text-3xl font-bold text-slate-800">Manage Agents</h1>
				<p class="mt-1 text-slate-500">View and manage all agents in the system</p>
			</div>
			<a
				href={resolve('/admin/createAgent')}
				class="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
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
			<!-- Agents Table -->
			<div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
				<table class="min-w-full divide-y divide-slate-200">
					<thead class="bg-slate-50">
						<tr>
							<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Agent
							</th>
							<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Contact
							</th>
							<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Properties
							</th>
							<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
								Pending
							</th>
							<th class="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
								Actions
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-slate-200 bg-white">
						{#each agents as agent}
							<tr class="transition hover:bg-slate-50">
								<td class="whitespace-nowrap px-6 py-4">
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
								<td class="whitespace-nowrap px-6 py-4">
									<div class="text-sm text-slate-800">{agent.phone || 'No phone'}</div>
									<div class="text-sm text-slate-500">{agent.city || 'No city'}</div>
								</td>
								<td class="whitespace-nowrap px-6 py-4">
									<div class="text-sm font-medium text-slate-800">
										{agent.stats?.propertyCount || 0}
									</div>
								</td>
								<td class="whitespace-nowrap px-6 py-4">
									<span class="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
										{agent.stats?.pendingCount || 0}
									</span>
								</td>
								<td class="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
									<a
										href={resolve(`/listings/agent/${agent.id}`)}
										class="mr-3 text-slate-600 hover:text-slate-800"
									>
										View Properties
									</a>
								<button
									type="button"
									onclick={() => confirmDelete(agent)}
									class="text-red-600 hover:text-red-800"
									>
										Delete
									</button>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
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
