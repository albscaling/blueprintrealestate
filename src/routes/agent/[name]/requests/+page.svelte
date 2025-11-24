<script>
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { extractRole } from '$lib/services/auth';
	import { page } from '$app/stores';
	import Navigation from '$lib/components/Navigation.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let user = $state(null);
	let activeTab = $state('pending');
	let pending = $state([]);
	let approved = $state([]);
	let declined = $state([]);
	let loading = $state(true);

	async function checkAuth() {
		const { data: authData } = await supabase.auth.getUser();
		user = authData?.user || null;
		const role = extractRole(user);
		if (!user || role !== 'agent') {
			goto(resolve('/login'));
			return;
		}

		// Fetch requests client-side
		await loadRequests();
	}

	async function loadRequests() {
		loading = true;
		const { data: requests } = await supabase
			.from('property_requests')
			.select('*')
			.eq('agent_id', user.id)
			.order('created_at', { ascending: false });

		pending = requests?.filter((r) => r.status === 'pending') || [];
		approved = requests?.filter((r) => r.status === 'approved') || [];
		declined = requests?.filter((r) => r.status === 'declined') || [];
		loading = false;
	}

	onMount(checkAuth);

	const tabs = $derived([
		{ id: 'pending', label: 'Pending', count: pending.length },
		{ id: 'approved', label: 'Approved', count: approved.length },
		{ id: 'declined', label: 'Declined', count: declined.length }
	]);

	const currentRequests = $derived(
		activeTab === 'pending' ? pending : activeTab === 'approved' ? approved : declined
	);
</script>

<svelte:head>
	<title>My Requests - Blueprint Real Estate</title>
</svelte:head>

<div class="min-h-screen bg-slate-50">
	<Navigation variant="admin" />
	
	<section class="mx-auto max-w-4xl space-y-6 px-4 pt-28 pb-12 sm:px-6 lg:px-8">
		<div>
			<a
				href={resolve(`/agent/${$page.params.name}`)}
				class="text-sm text-slate-700 hover:text-slate-900">← Back to Dashboard</a
			>
			<h1 class="mt-4 text-3xl font-bold tracking-tight text-slate-900">My Requests</h1>
		<p class="mt-2 text-slate-600">Track the status of your property submissions</p>
	</div>

	{#if loading}
		<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
			<p class="text-slate-600">Loading requests...</p>
		</div>
	{:else}
		<div class="border-b border-slate-200">
			<nav class="-mb-px flex gap-6">
				{#each tabs as tab (tab.id)}
					<button
						type="button"
						onclick={() => (activeTab = tab.id)}
						class="border-b-2 px-1 py-4 text-sm font-medium transition {activeTab === tab.id
							? 'border-slate-800 text-slate-800'
							: 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'}"
					>
						{tab.label}
						<span
							class="ml-2 rounded-full px-2 py-0.5 text-xs {activeTab === tab.id
								? 'bg-slate-100 text-slate-800'
								: 'bg-slate-100 text-slate-600'}"
						>
							{tab.count}
						</span>
					</button>
				{/each}
			</nav>
		</div>

		{#if currentRequests.length === 0}
			<div class="rounded-xl border border-slate-200 bg-white p-8 text-center">
				<p class="text-slate-600">No {activeTab} requests.</p>
			</div>
		{:else}
			<div class="space-y-4">
				{#each currentRequests as req (req.id)}
					<div class="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
						<div class="flex items-start justify-between">
							<div class="flex-1">
								<h3 class="text-lg font-semibold text-slate-900">{req.title}</h3>
								<p class="mt-1 text-sm text-slate-600">{req.description || 'No description'}</p>
								
								<div class="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-700">
									<div><strong>Price:</strong> ${req.price?.toLocaleString()}</div>
									<div><strong>Location:</strong> {req.location || 'N/A'}</div>
									{#if req.rooms}
										<div><strong>Rooms:</strong> {req.rooms}</div>
									{/if}
									{#if req.m2_living}
										<div><strong>Living Area:</strong> {req.m2_living} m²</div>
									{/if}
									{#if req.m2_neto}
										<div><strong>Net Area:</strong> {req.m2_neto} m²</div>
									{/if}
									{#if req.year_built}
										<div><strong>Year Built:</strong> {req.year_built}</div>
									{/if}
									{#if req.month_built}
										<div><strong>Month Built:</strong> {req.month_built}</div>
									{/if}
									{#if req.latitude && req.longitude}
										<div class="col-span-2"><strong>Coordinates:</strong> {req.latitude.toFixed(4)}, {req.longitude.toFixed(4)}</div>
									{/if}
								</div>

								{#if req.image_urls && req.image_urls.length > 0}
									<div class="mt-3">
										<p class="text-sm font-medium text-slate-700 mb-2">
											Images ({req.image_urls.length}):
										</p>
										<div class="grid grid-cols-3 gap-2">
											{#each req.image_urls as imageUrl, idx (imageUrl)}
												<a
													href={imageUrl}
													target="_blank"
													class="group relative aspect-video overflow-hidden rounded-lg border border-slate-300 hover:border-slate-700"
												>
													<img
														src={imageUrl}
														alt="Property {idx + 1}"
														class="h-full w-full object-cover transition group-hover:scale-105"
													/>
													<div class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition"></div>
												</a>
											{/each}
										</div>
									</div>
								{:else if req.image_url}
									<div class="mt-3">
										<a
											href={req.image_url}
											target="_blank"
											class="group relative block aspect-video w-48 overflow-hidden rounded-lg border border-slate-300 hover:border-slate-700"
										>
											<img
												src={req.image_url}
												alt="Property"
												class="h-full w-full object-cover transition group-hover:scale-105"
											/>
										</a>
									</div>
								{/if}
								<div class="mt-3 text-xs text-slate-500">
									Submitted: {new Date(req.created_at).toLocaleDateString()}
									{#if req.reviewed_at}
										• Reviewed: {new Date(req.reviewed_at).toLocaleDateString()}
									{/if}
								</div>
							</div>
							<div>
								<span
									class="inline-block rounded-full px-3 py-1 text-xs font-medium {req.status ===
									'approved'
										? 'bg-green-100 text-green-800'
										: req.status === 'declined'
											? 'bg-red-100 text-red-800'
											: 'bg-yellow-100 text-yellow-800'}"
								>
									{req.status}
								</span>
							</div>
						</div>

						{#if req.status === 'declined' && req.admin_comment}
							<div class="mt-4 rounded-lg bg-red-50 p-4">
								<p class="text-sm font-medium text-red-800">Reason for Decline:</p>
								<p class="mt-1 text-sm text-red-700">{req.admin_comment}</p>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	{/if}
	</section>
	
	<Footer />
</div>
